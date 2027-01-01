import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCompanies } from "@/lib/company-data";
import { createCompanySearch, normalize } from "@/lib/company-search";
const csv = readFileSync(`${process.cwd()}/public/data/companies.csv`, "utf8");
const companies = parseCompanies(csv);
const search = createCompanySearch(companies);
describe("Authoritative dataset", () => {
  it("preserves all 600 records, seven original fields and 90 previous names", () => {
    expect(companies).toHaveLength(600);
    expect(Object.keys(companies[0] ?? {})).toHaveLength(7);
    expect(companies.filter((company) => company.old_name)).toHaveLength(90);
    expect(new Set(companies.map((company) => company.company_number)).size).toBe(600);
  });
  it("parses BOM, quoted commas, escaped quotes and multiline cells without loss", () => {
    const quoted = csv.replace(
      "Chandika Textiles Private Limited",
      '"Chandika, ""Textiles""\nPrivate Limited"',
    );
    expect(parseCompanies(`\uFEFF${quoted}`)[0]?.name).toBe(
      'Chandika, "Textiles"\nPrivate Limited',
    );
  });
  it("fails clearly instead of silently dropping malformed or missing records", () => {
    expect(() => parseCompanies("name,company_number\nTest,123")).toThrow("required columns");
    expect(() => parseCompanies(csv.split("\n").slice(0, -2).join("\n"))).toThrow("600");
    expect(() => parseCompanies(csv.replace("Chandika Textiles Private Limited", ""))).toThrow(
      "missing its name",
    );
    expect(() =>
      parseCompanies(csv.replace("Chandika Textiles Private Limited", '"Chandika')),
    ).toThrow("could not be parsed");
  });
});
describe("Deterministic company search", () => {
  it("prioritizes an exact current-name match", () => {
    expect(search("Chandika Textiles Private Limited")[0]?.company.company_number).toBe(
      "U63241UP2023PTC100000",
    );
    expect(search("Chandika Textiles Private Limited")[0]?.confidence).toBe("Exact match");
  });
  it("finds an exact previous name with truthful match context", () => {
    const result = search("Everline Foods Pvt Ltd")[0];
    expect(result?.company.name).toBe("Quillon Agro India Private Limited");
    expect(result?.field).toBe("Previous name");
    expect(result?.confidence).toBe("Exact match");
  });
  it("puts exact CIN first, including lower case and punctuation", () => {
    expect(search("u63241-up2023ptc100000")[0]?.company.company_number).toBe(
      "U63241UP2023PTC100000",
    );
    expect(search("u63241-up2023ptc100000")[0]?.tier).toBe(0);
  });
  it("finds real records despite typos", () => {
    expect(search("Chandka Textiles")[0]?.company.company_number).toBe("U63241UP2023PTC100000");
  });
  it("supports partial names and reordered tokens", () => {
    expect(search("Textiles Chandika")[0]?.company.company_number).toBe("U63241UP2023PTC100000");
    expect(search("Chandika Text")[0]?.company.company_number).toBe("U63241UP2023PTC100000");
  });
  it("normalizes legal abbreviations without merging private and public distinctions", () => {
    expect(normalize("  CHANDIKA, Textiles PVT. LTD. ")).toBe("chandika textiles private limited");
    expect(normalize("Company Limited")).not.toBe(normalize("Company Private Limited"));
    expect(search("Chandika Textiles Pvt Ltd")[0]?.tier).toBe(1);
  });
  it("enforces state and status filters together", () => {
    const results = search("Bluepeak", { state: "Maharashtra", status: "Active" });
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every(
        (result) => result.company.state === "Maharashtra" && result.company.status === "Active",
      ),
    ).toBe(true);
    expect(search("", { status: "Active" })).toHaveLength(339);
  });
  it("treats blank, whitespace, punctuation and excessively long inputs gracefully", () => {
    for (const input of ["", "   ", "!!..", "x".repeat(201)]) expect(search(input)).toEqual([]);
    expect(search("!!!", { state: "Delhi" })).toEqual([]);
  });
  it("returns no matches for unrelated text", () => {
    expect(search("zzqxxvzzqq")).toEqual([]);
  });
  it("keeps real near-twins distinct and does not let fuzzy matches hide exact names", () => {
    const exact = companies.filter(
      (company) => company.name === "Bluepeak Electricals Private Limited",
    );
    expect(exact.length).toBeGreaterThan(1);
    const results = search("Bluepeak Electricals Private Limited");
    expect(results.slice(0, exact.length).every((result) => result.tier === 1)).toBe(true);
    expect(
      new Set(results.slice(0, exact.length).map((result) => result.company.company_number)).size,
    ).toBe(exact.length);
  });
  it("sorts by company name and actual incorporation dates", () => {
    const names = search("Bluepeak", { sort: "name" }).map((result) => result.company.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const newest = search("", { state: "Delhi", sort: "newest" }).map(
      (result) => result.company.incorporated,
    );
    expect(newest).toEqual([...newest].sort().reverse());
    const oldest = search("", { state: "Delhi", sort: "oldest" }).map(
      (result) => result.company.incorporated,
    );
    expect(oldest).toEqual([...oldest].sort());
  });
  it("finds every original record by exact CIN", () => {
    for (const company of companies)
      expect(search(company.company_number)[0]?.company.company_number).toBe(
        company.company_number,
      );
  });
});
