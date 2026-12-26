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

test("legacy WP handling is scoped to the root and retired /en homepage", () => {
  assert.match(PROXY, /path !== "\/" && path !== "\/en"/);
});

test("legacy WP redirect is permanent (308), strips the query, targets /", () => {
  const block = PROXY.slice(
    PROXY.indexOf("isLegacyWpHomepage(request.nextUrl)"),
    PROXY.indexOf('pathname === "/en"'),
  );
  assert.match(block, /NextResponse\.redirect\(url, 308\)/);
  assert.match(block, /url\.search = ""/);
  // Canonical destination is the clean homepage — never /en.
  assert.match(block, /new URL\("\/", siteUrl\)/);
  assert.match(block, /url\.pathname = "\/"/);
  assert.ok(!block.includes('"/en"'), "WP redirect must not target /en");
});

test("retired /en prefix redirects permanently to the clean path", () => {
  assert.match(PROXY, /pathname === "\/en" \|\| pathname\.startsWith\("\/en\/"\)/);
  const block = PROXY.slice(
    PROXY.indexOf('pathname === "/en"'),
    PROXY.indexOf("LEGACY_LOCALE_REDIRECTS) {"),
  );
  assert.match(block, /pathname\.slice\(3\)/);
  assert.match(block, /NextResponse\.redirect\(url, 308\)/);
  // Query string is preserved via nextUrl.clone() — UTM params survive.
  assert.match(block, /request\.nextUrl\.clone\(\)/);
});

test("/en root maps to / and unknown /en paths keep their remainder", () => {
  assert.match(PROXY, /rest === "" \? "\/" : rest/);
});

test("legacy WP check runs before next-intl middleware", () => {
  assert.ok(
    PROXY.indexOf("isLegacyWpHomepage(request.nextUrl)") <
      PROXY.indexOf("return handleIntl(request)"),
  );
});

test("/en strip runs before the next-intl middleware", () => {
  assert.ok(
    PROXY.indexOf('pathname === "/en"') <
      PROXY.indexOf("return handleIntl(request)"),
  );
});

test("retired-locale redirects target unprefixed paths", () => {
  assert.match(PROXY, /prefix: "\/hi-Deva"/);
  assert.match(PROXY, /prefix: "\/hi"/);
  // No destination field — rest is used directly, so /hi/x → /x.
  assert.ok(!PROXY.includes('destination: "/en"'));
  assert.match(PROXY, /url\.pathname = rest === "" \? "\/" : rest/);
});

test("redirect rules cannot loop: no rule emits an /en or /hi target", () => {
  // Every redirect builds its target from `rest` or "/" — never a
  // literal locale prefix — so a redirected request cannot match a
  // redirect rule again.
  const redirects = PROXY.match(/url\.pathname = [^\n]+/g) ?? [];
  for (const line of redirects) {
    assert.ok(!line.includes('"/en"'), `loop risk: ${line}`);
    assert.ok(!line.includes('"/hi'), `loop risk: ${line}`);
  }
});
