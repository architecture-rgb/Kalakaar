/**
 * Consultation enquiry submission with cold-start tolerance.
 *
 * Two-phase flow:
 *   1. Wake-up — poll GET /health/ until it reports database:"ok"
 *      (Render free spins down after 15 min idle; Neon compute resumes
 *      after 5 min). Bounded by a 150 s deadline with exponential
 *      backoff + jitter.
 *   2. Submit — POST /consultations/ with a stable client_request_id
 *      (UUID). The same key is reused for every retry of this logical
 *      submission; the backend dedupes on it, so a lost response can
 *      never create a duplicate enquiry.
 *
 * The module is deliberately free of React/Next imports so it can be
 * unit-tested with plain node:test and mocked fetch/sleep/clock.
 */

export type SubmitPhase =
  | "connecting" // backend unreachable / cold-starting
  | "database" // API up, database still resuming
  | "submitting" // health confirmed, POST in flight
  | "retrying"; // a POST attempt failed; retrying with the same key

export type SubmitResult =
  | { kind: "success" }
  | { kind: "validation"; fields: string[] }
  | { kind: "unavailable" };

export interface SubmitEnquiryOptions {
  /** e.g. https://api.example.com/api/v1 (no trailing slash needed) */
  apiBaseUrl: string;
  /** Form fields exactly as the API expects (website honeypot included). */
  payload: Record<string, unknown>;
  /** Stable UUID for this logical submission — reused across retries. */
  clientRequestId: string;
  onPhase?: (phase: SubmitPhase) => void;
  // --- injectable seams for tests ---
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  random?: () => number;
  healthTimeoutMs?: number;
  postTimeoutMs?: number;
  /** Overall wake-up budget. Default 150 000 ms. */
  deadlineMs?: number;
  /** POST attempts per submission. Default 3. */
  maxPostAttempts?: number;
  /** Cap on a single Retry-After wait. Default 90 000 ms. */
  maxWait429Ms?: number;
}

const DEFAULTS = {
  healthTimeoutMs: 10_000,
  postTimeoutMs: 20_000,
  deadlineMs: 150_000,
  maxPostAttempts: 3,
  maxWait429Ms: 90_000,
} as const;

function backoffMs(attempt: number, random: () => number): number {
  return Math.min(2000 * 2 ** attempt, 15_000) * (0.5 + random());
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

type Probe = "ready" | "degraded" | "down";

/**
 * Classify a health response:
 *  - "ready":    HTTP 200 + JSON body with database === "ok"
 *  - "degraded": valid JSON but database not ok (Neon resuming)
 *  - "down":     network error, timeout, non-2xx, or non-JSON body
 *                (e.g. the Render spin-up interstitial HTML page)
 */
async function probeHealth(
  fetchImpl: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<Probe> {
  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      url,
      { method: "GET", headers: { Accept: "application/json" } },
      timeoutMs,
    );
    if (!res.ok) return "down";
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) return "down";
    const body: unknown = await res.json();
    if (
      body !== null &&
      typeof body === "object" &&
      (body as Record<string, unknown>).database === "ok"
    ) {
      return "ready";
    }
    return "degraded";
  } catch {
    return "down";
  }
}

async function readErrorFields(res: Response): Promise<string[]> {
  try {
    const data: unknown = await res.json();
    if (data !== null && typeof data === "object") {
      return Object.keys(data as Record<string, unknown>);
    }
  } catch {
    // fall through
  }
  return [];
}

function parseRetryAfterMs(res: Response): number | null {
  const value = res.headers.get("retry-after");
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  return null;
}

export async function submitEnquiry(
  opts: SubmitEnquiryOptions,
): Promise<SubmitResult> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const sleep = opts.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const now = opts.now ?? (() => Date.now());
  const random = opts.random ?? Math.random;
  const healthTimeout = opts.healthTimeoutMs ?? DEFAULTS.healthTimeoutMs;
  const postTimeout = opts.postTimeoutMs ?? DEFAULTS.postTimeoutMs;
  const deadlineMs = opts.deadlineMs ?? DEFAULTS.deadlineMs;
  const maxPostAttempts = opts.maxPostAttempts ?? DEFAULTS.maxPostAttempts;
  const maxWait429 = opts.maxWait429Ms ?? DEFAULTS.maxWait429Ms;
  const { onPhase } = opts;

  const base = opts.apiBaseUrl.replace(/\/+$/, "");
  const deadline = now() + deadlineMs;

  // Phase 1 — wake-up: poll health until the database reports ready or
  // the overall deadline passes. Never claims success from this phase.
  let healthAttempt = 0;
  for (;;) {
    const probe = await probeHealth(
      fetchImpl,
      `${base}/health/`,
      healthTimeout,
    );
    if (probe === "ready") break;
    if (now() >= deadline) return { kind: "unavailable" };
    onPhase?.(probe === "degraded" ? "database" : "connecting");
    await sleep(backoffMs(healthAttempt, random));
    healthAttempt += 1;
  }

  // Phase 2 — submit. The idempotency key is embedded in the body once
  // and reused verbatim for every attempt.
  const body = JSON.stringify({
    ...opts.payload,
    client_request_id: opts.clientRequestId,
  });
  const url = `${base}/consultations/`;

  for (let attempt = 0; attempt < maxPostAttempts; attempt += 1) {
    onPhase?.(attempt === 0 ? "submitting" : "retrying");
    let res: Response;
    try {
      res = await fetchWithTimeout(
        fetchImpl,
        url,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body,
        },
        postTimeout,
      );
    } catch {
      // Network error or AbortController timeout — the request may or
      // may not have committed; the stable key makes a retry safe.
      if (attempt === maxPostAttempts - 1) return { kind: "unavailable" };
      await sleep(backoffMs(attempt, random));
      continue;
    }

    if (res.status === 201) return { kind: "success" };

    if (res.status === 400) {
      // Validation failure — deterministic, never retried automatically.
      return { kind: "validation", fields: await readErrorFields(res) };
    }

    if (res.status === 429) {
      // Honour Retry-After when present, capped so the form can't hang
      // for a whole throttle window; exhaustion falls back to manual retry.
      if (attempt === maxPostAttempts - 1) return { kind: "unavailable" };
      const retryAfter = parseRetryAfterMs(res) ?? 60_000;
      await sleep(Math.min(retryAfter, maxWait429));
      continue;
    }

    if (res.status >= 500) {
      if (attempt === maxPostAttempts - 1) return { kind: "unavailable" };
      await sleep(backoffMs(attempt, random));
      continue;
    }

    // Any other status (403/404/etc.) is not retryable.
    return { kind: "unavailable" };
  }

  return { kind: "unavailable" };
}
