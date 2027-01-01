import Fuse from "fuse.js";
import type { Company } from "./company-data";

export function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bpvt\b/g, "private")
    .replace(/\bltd\b/g, "limited")
    .replace(/\bco\b/g, "company")
    .replace(/\s+/g, " ");
}
const sortedTokens = (value: string) => value.split(" ").sort().join(" ");
export type MatchField = "Current name" | "Previous name" | "CIN";
export type SearchResult = {
  company: Company;
  field: MatchField;
  matchedValue: string;
  tier: number;
  score: number;
  confidence: string;
};
export type SearchOptions = { state?: string; status?: string; sort?: string };
type Entry = {
  company: Company;
  field: MatchField;
  text: string;
  sorted: string;
  original: string;
};
export function createCompanySearch(companies: Company[]) {
  const entries: Entry[] = companies.flatMap((company) =>
    (
      [
        ["Current name", company.name],
        ["Previous name", company.old_name],
        ["CIN", company.company_number],
      ] as const
    )
      .filter(([, text]) => text.trim())
      .map(([field, original]) => ({
        company,
        field,
        original,
        text: normalize(original),
        sorted: sortedTokens(normalize(original)),
      })),
  );
  const fuse = new Fuse(entries, {
    keys: ["text", "sorted"],
    includeScore: true,
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
  return (input: string, options: SearchOptions = {}): SearchResult[] => {
    const query = normalize(input);
    if (input.length > 200 || (!query && !(options.state || options.status))) return [];
    if (!query && input.trim()) return [];
    const found = new Map<Company, SearchResult>();
    const add = (entry: Entry, tier: number, score: number) => {
      const previous = found.get(entry.company);
      if (previous && (previous.tier < tier || (previous.tier === tier && previous.score <= score)))
        return;
      found.set(entry.company, {
        company: entry.company,
        field: entry.field,
        matchedValue: entry.original,
        tier,
        score,
        confidence:
          tier <= 2
            ? "Exact match"
            : tier <= 4
              ? "Strong match"
              : score <= 0.15
                ? "Close match"
                : "Possible match",
      });
    };
    if (!query)
      companies.forEach((company) =>
        found.set(company, {
          company,
          field: "Current name",
          matchedValue: company.name,
          tier: 6,
          score: 1,
          confidence: "In your filters",
        }),
      );
    else {
      const tokens = query.split(" ");
      for (const entry of entries) {
        if (entry.text.replace(/ /g, "") === query.replace(/ /g, "") && entry.field === "CIN")
          add(entry, 0, 0);
        else if (entry.text === query) add(entry, entry.field === "Current name" ? 1 : 2, 0);
        else if (entry.sorted === sortedTokens(query)) add(entry, 3, 0);
        else if (
          entry.text.includes(query) ||
          tokens.every((token) => entry.text.split(" ").some((word) => word.startsWith(token)))
        )
          add(entry, 4, (query.length / entry.text.length) * -1);
      }
      if (query.length >= 3)
        for (const match of fuse.search(query)) add(match.item, 5, match.score ?? 1);
    }
    const results = [...found.values()].filter(
      ({ company }) =>
        (!options.state || company.state === options.state) &&
        (!options.status || company.status === options.status),
    );
    return results.sort((a, b) => {
      if (options.sort === "name")
        return (
          a.company.name.localeCompare(b.company.name) ||
          a.company.company_number.localeCompare(b.company.company_number)
        );
      if (options.sort === "newest" || options.sort === "oldest") {
        const delta = a.company.incorporated.localeCompare(b.company.incorporated);
        if (delta) return options.sort === "newest" ? -delta : delta;
      }
      return (
        a.tier - b.tier ||
        a.score - b.score ||
        a.company.name.localeCompare(b.company.name) ||
        a.company.company_number.localeCompare(b.company.company_number)
      );
    });
  };
}
