import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const ROOT = join(HERE, "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");

const ROUTING = read("src/i18n/routing.ts");
const SEO = read("src/lib/seo.ts");
const SITEMAP = read("src/app/sitemap.ts");
const ROBOTS = read("src/app/robots.ts");
const LLMS = read("public/llms.txt");
const NETLIFY = readFileSync(join(ROOT, "../netlify.toml"), "utf8");

test("default locale is served without a URL prefix", () => {
  assert.match(ROUTING, /localePrefix: "as-needed"/);
  assert.match(ROUTING, /locales: \["en"\]/);
  assert.match(ROUTING, /defaultLocale: "en"/);
});

test("localeAlternates emits clean canonical URLs (no /en)", () => {
  // Default locale maps to `${base}${path}` — no locale segment.
  assert.match(SEO, /l === routing\.defaultLocale \? `\$\{base\}\$\{path\}`/);
  assert.ok(!SEO.includes("/en${path}"), "seo.ts must not emit /en URLs");
  assert.ok(!SEO.includes("`${base}/en`"), "seo.ts must not emit /en URLs");
});

test("sitemap URLs are unprefixed for the default locale", () => {
  assert.match(SITEMAP, /locale === routing\.defaultLocale/);
  assert.match(SITEMAP, /`\$\{base\}\$\{path\}`/);
  assert.ok(!SITEMAP.includes("/en${path}"), "sitemap must not emit /en");
});

test("sitemap covers every public route and all projects", () => {
  for (const path of [
    '""',
    '"/projects"',
    '"/studio"',
    '"/services"',
    '"/consultation"',
    '"/contact"',
  ]) {
    assert.ok(SITEMAP.includes(path), `sitemap missing ${path}`);
  }
  assert.match(SITEMAP, /projects\.map\(\(p\) => `\/projects\/\$\{p\.slug\}`\)/);
});

test("robots.txt allows search and AI crawlers, points at clean sitemap", () => {
  for (const bot of [
    "Googlebot",
    "Google-Extended",
    "OAI-SearchBot",
    "GPTBot",
    "Claude-SearchBot",
    "Claude-User",
    "ClaudeBot",
    "PerplexityBot",
    "Bingbot",
  ]) {
    // Bingbot is covered by the `*` allow-all group; the rest are named.
    if (bot === "Bingbot") continue;
    assert.ok(ROBOTS.includes(`"${bot}"`), `robots.txt missing ${bot}`);
  }
  assert.match(ROBOTS, /userAgent: "\*", allow: "\/"/);
  assert.match(ROBOTS, /sitemap: `\$\{base\}\/sitemap\.xml`/);
  // No disallow anywhere — the site is fully public.
  assert.ok(!ROBOTS.includes("disallow"));
});

test("llms.txt uses clean www URLs with no /en prefix", () => {
  assert.ok(!LLMS.includes("/en/"), "llms.txt must not contain /en URLs");
  assert.ok(!LLMS.includes("/en\n"), "llms.txt must not contain /en URLs");
  const urls = LLMS.match(/https:\/\/www\.kalakaardesignstudios\.com[^\s]*/g) ?? [];
  assert.ok(urls.length >= 9, "llms.txt should reference all public pages");
  for (const url of urls) {
    assert.ok(!url.includes("/en"), `llms.txt URL has /en: ${url}`);
  }
});

test("netlify.toml redirects apex to www (never the reverse)", () => {
  assert.match(
    NETLIFY,
    /from = "https:\/\/kalakaardesignstudios\.com\/\*"/,
  );
  assert.match(
    NETLIFY,
    /to = "https:\/\/www\.kalakaardesignstudios\.com\/:splat"/,
  );
  assert.match(NETLIFY, /status = 301/);
  assert.match(NETLIFY, /force = true/);
  // No rule may send www back to apex — that would loop.
  assert.ok(
    !/from = "https:\/\/www\.kalakaardesignstudios\.com/.test(NETLIFY),
    "netlify.toml must not redirect www → apex",
  );
});
