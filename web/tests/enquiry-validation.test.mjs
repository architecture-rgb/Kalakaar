// Unit tests for src/lib/enquiry-validation.ts — run with: node --test tests/
// Covers the client-side rules behind the form-level review warning.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  ENQUIRY_FIELD_ORDER,
  validateEnquiry,
} from "../src/lib/enquiry-validation.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

const VALID = {
  name: "Anurag Aman",
  phone: "+91 82391 46691",
  email: "anurag@example.com",
  project_type: "residential",
  project_location: "Jaipur",
  project_area: "5000 sqft",
  project_stage: "concept",
  message: "Hello",
};

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  project_type: "",
  project_location: "",
  project_area: "",
  project_stage: "",
  message: "",
};

test("empty form flags all mandatory fields", () => {
  const errors = validateEnquiry(EMPTY);
  assert.equal(errors.name, "nameShort");
  assert.equal(errors.phone, "required");
  assert.equal(errors.project_type, "required");
  assert.equal(errors.email, undefined);
});

test("missing mandatory fields are all reported", () => {
  const errors = validateEnquiry({ ...VALID, name: "", project_type: "" });
  assert.equal(errors.name, "nameShort");
  assert.equal(errors.project_type, "required");
  assert.equal(errors.phone, undefined);
});

test("invalid email is reported; blank email is allowed", () => {
  assert.equal(validateEnquiry({ ...VALID, email: "not-an-email" }).email, "emailInvalid");
  assert.equal(validateEnquiry({ ...VALID, email: "   " }).email, undefined);
  assert.equal(validateEnquiry({ ...VALID, email: "" }).email, undefined);
});

test("invalid phone formats are rejected", () => {
  for (const phone of ["abc", "+1", "12345", "++--  "]) {
    const errors = validateEnquiry({ ...VALID, phone });
    assert.ok(errors.phone, `expected phone error for ${JSON.stringify(phone)}`);
  }
  assert.equal(validateEnquiry({ ...VALID, phone: "8239146691" }).phone, undefined);
  assert.equal(validateEnquiry({ ...VALID, phone: "+91 82391 46691" }).phone, undefined);
});

test("fully valid values produce no errors", () => {
  assert.deepEqual(validateEnquiry(VALID), {});
});

test("field order matches the visual form order for focus management", () => {
  assert.deepEqual(ENQUIRY_FIELD_ORDER.slice(0, 4), [
    "name",
    "phone",
    "project_type",
    "email",
  ]);
});

test("all website locales define the review warning strings", () => {
  for (const loc of ["en", "hi", "hi-Deva"]) {
    const messages = JSON.parse(
      readFileSync(join(HERE, `../src/messages/${loc}.json`), "utf8"),
    );
    const errors = messages.consultation.form.errors;
    assert.ok(errors.reviewTitle, `${loc} missing errors.reviewTitle`);
    assert.ok(errors.reviewBody, `${loc} missing errors.reviewBody`);
  }
});
