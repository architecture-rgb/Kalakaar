import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const locales = ["en", "hi", "hi-Deva"];
const messages = Object.fromEntries(
  locales.map((locale) => [
    locale,
    JSON.parse(
      readFileSync(join(HERE, `../src/messages/${locale}.json`), "utf8"),
    ),
  ]),
);

function flatten(value, path = "", result = {}) {
  for (const [key, child] of Object.entries(value)) {
    const childPath = path ? `${path}.${key}` : key;
    if (Array.isArray(child)) {
      child.forEach((item, index) =>
        flatten({ [index]: item }, childPath, result),
      );
    } else if (child && typeof child === "object") {
      flatten(child, childPath, result);
    } else {
      result[childPath] = child;
    }
  }
  return result;
}

test("all three message files have identical keys and interpolation tokens", () => {
  const flattened = Object.fromEntries(
    locales.map((locale) => [locale, flatten(messages[locale])]),
  );
  const expectedKeys = Object.keys(flattened.en).sort();

  for (const locale of locales.slice(1)) {
    assert.deepEqual(Object.keys(flattened[locale]).sort(), expectedKeys);
    for (const key of expectedKeys) {
      const placeholders = (value) =>
        [...String(value).matchAll(/\{[^}]+\}/g)]
          .map(([placeholder]) => placeholder)
          .sort();
      assert.deepEqual(
        placeholders(flattened[locale][key]),
        placeholders(flattened.en[key]),
        `${locale} placeholder mismatch at ${key}`,
      );
    }
  }
});

test("language switcher labels distinguish both Hindi scripts", () => {
  for (const locale of locales) {
    assert.equal(messages[locale].language.en, "English");
    assert.equal(messages[locale].language.hi, "Hindi");
    assert.equal(messages[locale].language.hiDeva, "हिंदी");
  }
});
