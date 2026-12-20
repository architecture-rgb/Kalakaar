import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const MESSAGES_DIR = join(HERE, "../src/messages");
const locales = ["en"];
const messages = Object.fromEntries(
  locales.map((locale) => [
    locale,
    JSON.parse(
      readFileSync(join(MESSAGES_DIR, `${locale}.json`), "utf8"),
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

test("only the English message file ships", () => {
  const files = readdirSync(MESSAGES_DIR)
    .filter((file) => file.endsWith(".json"))
    .sort();
  assert.deepEqual(files, ["en.json"]);
});

test("en.json has no leftover language-switcher strings", () => {
  for (const locale of locales) {
    assert.equal(messages[locale].language, undefined);
    const flat = flatten(messages[locale]);
    for (const key of Object.keys(flat)) {
      assert.ok(!key.startsWith("language."), `unexpected key ${key}`);
    }
  }
});
