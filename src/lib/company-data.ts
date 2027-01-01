import Papa from "papaparse";
import { queryOptions } from "@tanstack/react-query";

export type Company = Record<string, string> & {
  company_number: string;
  name: string;
  old_name: string;
  state: string;
  incorporated: string;
  status: string;
  paid_up_capital_inr: string;
};
export const REQUIRED_HEADERS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
];
export function parseCompanies(csv: string): Company[] {
  const parsed = Papa.parse<Record<string, string>>(csv.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    dynamicTyping: false,
  });
  if (parsed.errors.length)
    throw new Error("The company CSV could not be parsed. Check its quoting and column structure.");
  if (REQUIRED_HEADERS.some((key) => !parsed.meta.fields?.includes(key)))
    throw new Error("The dataset is missing required columns. Restore the original CSV.");
  if (parsed.data.length !== 600)
    throw new Error(
      `Expected 600 company records, but found ${parsed.data.length}. Restore the complete CSV.`,
    );
  const records = parsed.data.map(
    (row) =>
      Object.fromEntries(
        Object.entries(row).map(([key, value]) => [key, typeof value === "string" ? value : ""]),
      ) as Company,
  );
  if (records.some((row) => !row.name.trim() || !row.company_number.trim()))
    throw new Error(
      "A company record is missing its name or company number. No records have been silently removed.",
    );
  return records;
}
export const companiesQuery = queryOptions({
  queryKey: ["companies", "assessment-v1"],
  queryFn: async () => {
    const asset = await import("../../public/data/companies.csv?raw");
    return parseCompanies(asset.default);
  },
  staleTime: Infinity,
  retry: false,
});
export function dateLabel(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "Not provided";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}
export function capitalLabel(value: string) {
  const number = Number(value);
  return value && Number.isFinite(number)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(number)
    : value || "Not provided";
}
