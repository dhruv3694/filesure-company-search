import fs from "node:fs";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import Papa from "papaparse";
const bytes = fs.readFileSync(new URL("../public/data/companies.csv", import.meta.url));
const parsed = Papa.parse(bytes.toString("utf8").replace(/^\uFEFF/, ""), {
  header: true,
  skipEmptyLines: "greedy",
});
assert.equal(parsed.errors.length, 0, "CSV must parse without errors");
assert.equal(parsed.data.length, 600, "All 600 records must be present");
const headers = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
];
assert.deepEqual(parsed.meta.fields, headers, "Original headers must be preserved");
for (const [index, row] of parsed.data.entries()) {
  for (const key of headers.filter((key) => key !== "old_name"))
    assert.ok(row[key]?.trim(), `Row ${index + 1}: missing ${key}`);
  assert.match(row.incorporated, /^\d{4}-\d{2}-\d{2}$/, `Row ${index + 1}: invalid date`);
  assert.ok(Number.isFinite(Number(row.paid_up_capital_inr)), `Row ${index + 1}: invalid capital`);
}
const hash = crypto.createHash("sha256").update(bytes).digest("hex");
assert.equal(
  hash,
  "fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09",
  "The authoritative source bytes must remain unchanged",
);
console.log(
  `Validated ${parsed.data.length} records, ${headers.length} original fields, ${parsed.data.filter((row) => row.old_name).length} previous names. SHA-256: ${hash}`,
);
