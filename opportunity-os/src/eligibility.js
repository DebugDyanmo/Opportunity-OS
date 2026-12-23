// Pass/fail rules, applied before ranking. A restriction is met only when the
// profile has a matching value, so a blank field hides restricted listings.
const RULES = [
  { label: "category", allowed: o => o.categories, open: "Any", value: p => p.category },
  { label: "education level", allowed: o => o.educationLevels, open: "Any", value: p => p.qualification },
  { label: "field of study", allowed: o => o.fields, open: "Any / Other", value: p => p.fieldOfStudy },
  { label: "gender", allowed: o => o.genders, open: "Any", value: p => p.gender },
  { label: "state", allowed: o => [o.location], open: "All India", value: p => p.state },
];

export function checkEligibility(profile, opp) {
  const missing = [];
  const failed = [];
  for (const rule of RULES) {
    const allowed = rule.allowed(opp);
    if (allowed.includes(rule.open)) continue;
    const value = rule.value(profile);
    if (!value) missing.push(rule.label);
    else if (!allowed.includes(value)) failed.push(rule.label);
  }
  return { eligible: missing.length === 0 && failed.length === 0, missing, failed };
}
