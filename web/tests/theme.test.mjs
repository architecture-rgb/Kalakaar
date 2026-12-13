import assert from "node:assert/strict";
import test from "node:test";
import { isTheme } from "../src/lib/theme.ts";

test("theme preferences are restricted to the explicit light and dark choices", () => {
  assert.equal(isTheme("light"), true);
  assert.equal(isTheme("dark"), true);
  assert.equal(isTheme("system"), false);
  assert.equal(isTheme(null), false);
});
