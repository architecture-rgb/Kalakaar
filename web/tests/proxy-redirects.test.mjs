import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const PROXY = readFileSync(join(HERE, "../src/proxy.ts"), "utf8");

test("legacy WordPress query params are enumerated", () => {
  for (const param of ["author", "cat", "page_id", "p"]) {
    assert.ok(
      PROXY.includes(`"${param}"`),
      `proxy.ts must handle ?${param}=`,
    );
  }
});

test("legacy WP handling is scoped to the root and /en homepage", () => {
  assert.match(PROXY, /path !== "\/" && path !== "\/en"/);
});

test("legacy WP redirect is permanent (308) and strips the query", () => {
  const block = PROXY.slice(
    PROXY.indexOf("isLegacyWpHomepage(request.nextUrl)"),
    PROXY.indexOf("LEGACY_LOCALE_REDIRECTS) {"),
  );
  assert.match(block, /NextResponse\.redirect\(url, 308\)/);
  assert.match(block, /url\.search = ""/);
  // Canonical destination is the /en homepage.
  assert.match(block, /new URL\("\/en", siteUrl\)/);
});

test("legacy WP check runs before next-intl middleware", () => {
  assert.ok(
    PROXY.indexOf("isLegacyWpHomepage(request.nextUrl)") <
      PROXY.indexOf("return handleIntl(request)"),
  );
});

test("retired-locale redirects are preserved", () => {
  assert.match(PROXY, /prefix: "\/hi-Deva", destination: "\/en"/);
  assert.match(PROXY, /prefix: "\/hi", destination: "\/en"/);
});
