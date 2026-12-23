import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEligibility } from "./eligibility.js";

const open = { categories: ["Any"], educationLevels: ["Any"], fields: ["Any / Other"], genders: ["Any"], location: "All India" };
const profile = { category: "OBC", qualification: "Undergraduate", fieldOfStudy: "Engineering", gender: "Female", state: "Maharashtra" };

test("unrestricted listing is open to a blank profile", () => {
  assert.equal(checkEligibility({}, open).eligible, true);
});

for (const [name, restriction] of [
  ["category", { categories: ["SC"] }],
  ["education", { educationLevels: ["PhD"] }],
  ["field", { fields: ["Science"] }],
  ["gender", { genders: ["Male"] }],
  ["state", { location: "Assam" }],
]) {
  test(`mismatched ${name} is not eligible`, () => {
    assert.equal(checkEligibility(profile, { ...open, ...restriction }).eligible, false);
  });
}

test("matching profile is eligible", () => {
  const opp = { categories: ["OBC"], educationLevels: ["Undergraduate"], fields: ["Engineering"], genders: ["Female"], location: "Maharashtra" };
  assert.equal(checkEligibility(profile, opp).eligible, true);
});

test("a missing value is reported, not assumed", () => {
  const result = checkEligibility({}, { ...open, categories: ["SC"] });
  assert.deepEqual(result, { eligible: false, missing: ["category"], failed: [] });
});
