// Unit tests for src/lib/submission.ts — run with: node --test tests/
// Uses node:test + mocked fetch/sleep/clock; no real timers or network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { submitEnquiry } from "../src/lib/submission.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const API = "https://api.example.com/api/v1";
const KEY = "3f6b1a2e-9c4d-4e8f-a1b2-c3d4e5f60718"; // gitleaks:allow — static test fixture, not a credential
const PAYLOAD = { name: "Test", phone: "+91 8239146691", project_type: "general" };

const instantSleep = async () => {};
const instantRandom = () => 0.5; // jitter factor = 1.0

function jsonRes(body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}
const healthOk = () => jsonRes({ status: "ok", service: "kalakaar-api", database: "ok" });
const healthDegraded = () => jsonRes({ status: "degraded", service: "kalakaar-api", database: "unavailable" });
const interstitial = () => new Response("<html>Render is waking up…</html>", { status: 200, headers: { "content-type": "text/html" } });

/** Build a fetchImpl from a queue of responders; records all calls. */
function mockFetch(handlers) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const h = handlers.length > 1 ? handlers.shift() : handlers[0];
    if (h instanceof Error) throw h;
    if (typeof h === "function") return h(url, init);
    return h;
  };
  return { fetchImpl, calls };
}
const posts = (calls) => calls.filter((c) => c.init.method === "POST");
const gets = (calls) => calls.filter((c) => !c.init.method || c.init.method === "GET");

test("health degraded -> ready -> POST succeeds, same key sent", async () => {
  const { fetchImpl, calls } = mockFetch([healthDegraded, healthOk, jsonRes({ status: "received" }, { status: 201 })]);
  const phases = [];
  const result = await submitEnquiry({
    apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY,
    fetchImpl, sleep: instantSleep, random: instantRandom,
    onPhase: (p) => phases.push(p),
  });
  assert.equal(result.kind, "success");
  assert.equal(posts(calls).length, 1);
  const body = JSON.parse(posts(calls)[0].init.body);
  assert.equal(body.client_request_id, KEY);
  assert.equal(body.name, "Test");
  assert.ok(phases.includes("database"));
  assert.ok(phases.includes("submitting"));
  // health probe carries no PII
  assert.equal(gets(calls)[0].init.body, undefined);
});

test("Render interstitial HTML is treated as down and retried", async () => {
  const { fetchImpl, calls } = mockFetch([interstitial, interstitial, healthOk, jsonRes({ status: "received" }, { status: 201 })]);
  const result = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl, sleep: instantSleep, random: instantRandom });
  assert.equal(result.kind, "success");
  assert.ok(gets(calls).length >= 3);
});

test("health timeout/network error -> down -> recovers", async () => {
  const { fetchImpl } = mockFetch([new Error("network down"), healthOk, jsonRes({ status: "received" }, { status: 201 })]);
  const result = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl, sleep: instantSleep, random: instantRandom });
  assert.equal(result.kind, "success");
});

test("shared deadline bounds health polling and prevents a late POST", async () => {
  let elapsed = 0;
  const sleeps = [];
  const sleep = async (ms) => {
    sleeps.push(ms);
    elapsed += ms;
  };
  const { fetchImpl, calls } = mockFetch([healthDegraded]); // never ready
  const result = await submitEnquiry({
    apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY,
    fetchImpl, sleep, random: instantRandom, now: () => elapsed,
    deadlineMs: 7_000,
  });
  assert.equal(result.kind, "unavailable");
  assert.equal(sleeps.reduce((sum, ms) => sum + ms, 0), 7_000);
  assert.equal(gets(calls).length, 3);
  assert.equal(posts(calls).length, 0);
});

test("Retry-After wait cannot exceed the shared deadline", async () => {
  let elapsed = 0;
  const sleeps = [];
  const sleep = async (ms) => {
    sleeps.push(ms);
    elapsed += ms;
  };
  const { fetchImpl, calls } = mockFetch([
    healthOk,
    jsonRes({}, { status: 429, headers: { "retry-after": "60" } }),
  ]);
  const result = await submitEnquiry({
    apiBaseUrl: API,
    payload: PAYLOAD,
    clientRequestId: KEY,
    fetchImpl,
    sleep,
    random: instantRandom,
    now: () => elapsed,
    deadlineMs: 10_000,
  });
  assert.equal(result.kind, "unavailable");
  assert.deepEqual(sleeps, [10_000]);
  assert.equal(posts(calls).length, 1);
});

test("hung POST is cancelled at its request timeout", async () => {
  const { fetchImpl, calls } = mockFetch([
    healthOk,
    () => new Promise(() => {}),
  ]);
  const result = await submitEnquiry({
    apiBaseUrl: API,
    payload: PAYLOAD,
    clientRequestId: KEY,
    fetchImpl,
    sleep: instantSleep,
    random: instantRandom,
    postTimeoutMs: 10,
    maxPostAttempts: 1,
  });
  assert.equal(result.kind, "unavailable");
  assert.equal(posts(calls).length, 1);
});

test("lost POST response -> retry with the SAME uuid", async () => {
  const { fetchImpl, calls } = mockFetch([healthOk, new Error("socket hangup"), jsonRes({ status: "received" }, { status: 201 })]);
  const phases = [];
  const result = await submitEnquiry({
    apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY,
    fetchImpl, sleep: instantSleep, random: instantRandom,
    onPhase: (p) => phases.push(p),
  });
  assert.equal(result.kind, "success");
  const bodies = posts(calls).map((c) => JSON.parse(c.init.body));
  assert.equal(bodies.length, 2);
  assert.equal(bodies[0].client_request_id, KEY);
  assert.equal(bodies[1].client_request_id, KEY);
  assert.ok(phases.includes("retrying"));
});

test("POST 5xx retries bounded then unavailable", async () => {
  const { fetchImpl, calls } = mockFetch([healthOk, jsonRes({}, { status: 500 })]);
  const result = await submitEnquiry({
    apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY,
    fetchImpl, sleep: instantSleep, random: instantRandom, maxPostAttempts: 3,
  });
  assert.equal(result.kind, "unavailable");
  assert.equal(posts(calls).length, 3);
});

test("400 validation -> fields returned, no automatic retry", async () => {
  const { fetchImpl, calls } = mockFetch([healthOk, jsonRes({ phone: ["Enter a valid phone number."] }, { status: 400 })]);
  const result = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl, sleep: instantSleep, random: instantRandom });
  assert.equal(result.kind, "validation");
  assert.deepEqual(result.fields, ["phone"]);
  assert.equal(posts(calls).length, 1);
});

test("429 honours Retry-After then succeeds", async () => {
  const sleeps = [];
  const sleep = async (ms) => sleeps.push(ms);
  const { fetchImpl, calls } = mockFetch([
    healthOk,
    jsonRes({}, { status: 429, headers: { "retry-after": "5" } }),
    jsonRes({ status: "received" }, { status: 201 }),
  ]);
  const result = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl, sleep, random: instantRandom });
  assert.equal(result.kind, "success");
  assert.ok(sleeps.includes(5000));
  assert.equal(posts(calls).length, 2);
});

test("manual retry reuses caller-supplied uuid (component contract)", async () => {
  // Simulates the form's retry button: two submitEnquiry calls with the
  // same clientRequestId must send identical keys.
  const { fetchImpl: f1, calls: c1 } = mockFetch([healthOk, new Error("lost")]);
  const r1 = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl: f1, sleep: instantSleep, random: instantRandom, maxPostAttempts: 1 });
  assert.equal(r1.kind, "unavailable");

  const { fetchImpl: f2, calls: c2 } = mockFetch([healthOk, jsonRes({ status: "received" }, { status: 201 })]);
  const r2 = await submitEnquiry({ apiBaseUrl: API, payload: PAYLOAD, clientRequestId: KEY, fetchImpl: f2, sleep: instantSleep, random: instantRandom });
  assert.equal(r2.kind, "success");
  const k1 = JSON.parse(posts(c1)[0].init.body).client_request_id;
  const k2 = JSON.parse(posts(c2)[0].init.body).client_request_id;
  assert.equal(k1, KEY);
  assert.equal(k2, KEY);
});

test("submission module never touches web storage", () => {
  const src = readFileSync(join(HERE, "../src/lib/submission.ts"), "utf8");
  assert.ok(!src.includes("localStorage"));
  assert.ok(!src.includes("sessionStorage"));
  assert.ok(!src.includes("console.")); // no PII logging
});

test("English messages define the new status strings", () => {
  for (const loc of ["en"]) {
    const messages = JSON.parse(readFileSync(join(HERE, `../src/messages/${loc}.json`), "utf8"));
    const form = messages.consultation.form;
    for (const key of ["connecting", "database", "submitting", "retrying"]) {
      assert.ok(form.status[key], `${loc} missing status.${key}`);
    }
    for (const key of [
      "retry",
      "checkField",
      "reviewFields",
      "unavailable",
      "unavailableTitle",
      "unavailableWhatsApp",
      "unavailablePhone",
      "unavailableTalk",
    ]) {
      const path = key === "retry" ? ["retry"] : ["errors", key];
      const node = path.reduce((o, k) => o?.[k], form);
      assert.ok(node, `${loc} missing ${path.join(".")}`);
    }
    assert.ok(form.waiting.title, `${loc} missing waiting.title`);
    assert.equal(
      Object.keys(form.waiting.quotes).length,
      12,
      `${loc} should define all twelve waiting quotes`,
    );
  }
});
