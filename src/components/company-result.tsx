import { useState } from "react";
import {
  Building2,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Copy,
  Check,
  FileText,
  History,
  Info,
} from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { capitalLabel, dateLabel } from "@/lib/company-data";
import type { SearchResult } from "@/lib/company-search";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`status-badge ${status === "Active" ? "status-active" : status === "Strike Off" ? "status-off" : "status-other"}`}
    >
      <span />
      {status || "Not provided"}
    </span>
  );
}
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query
    .trim()
    .split(/[^a-zA-Z0-9]+/)
    .filter((token) => token.length > 1);
  if (!tokens.length) return <>{text}</>;
  const regex = new RegExp(
    `(${tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  return (
    <>
      {text
        .split(regex)
        .map((part, index) =>
          tokens.some((token) => token.toLowerCase() === part.toLowerCase()) ? (
            <mark key={index}>{part}</mark>
          ) : (
            <span key={index}>{part}</span>
          ),
        )}
    </>
  );
}
export function CompanyResult({ result, query }: { result: SearchResult; query: string }) {
  const { company, confidence, field, matchedValue } = result;
  const [copyFeedback, setCopyFeedback] = useState("");
  const labels: Record<string, string> = {
    company_number: "Company identification number (CIN)",
    name: "Current registered name",
    old_name: "Previous name",
    state: "Registered state",
    incorporated: "Date of incorporation",
    status: "Company status",
    paid_up_capital_inr: "Paid-up capital",
  };
  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopyFeedback("CIN copied to clipboard");
    } catch {
      setCopyFeedback("Copy unavailable. Select and copy the CIN shown above.");
    }
  }
  return (
    <Sheet onOpenChange={() => setCopyFeedback("")}>
      <SheetTrigger asChild>
        <button
          className="company-result"
          aria-label={`View details for ${company.name}, ${company.company_number}`}
        >
          <span className="company-avatar">
            <Building2 size={22} strokeWidth={1.6} />
          </span>
          <span className="result-body">
            <span className="result-title">
              <Highlight text={company.name} query={query} />
            </span>
            <span className="company-number">{company.company_number}</span>
            <span className="result-meta">
              <span>
                <MapPin size={13} />
                {company.state || "State not provided"}
              </span>
              <span>
                <CalendarDays size={13} />
                {dateLabel(company.incorporated)}
              </span>
            </span>
            {field === "Previous name" && (
              <span className="previous-match">
                Previously: <Highlight text={matchedValue} query={query} />
              </span>
            )}
            <span className="match-context">
              <span className="match-dot" />
              {confidence}
              <span className="context-separator">·</span>
              {result.tier === 6 ? "Filtered company" : `Matched ${field.toLowerCase()}`}
            </span>
          </span>
          <span className="result-end">
            <StatusBadge status={company.status} />
            <ArrowUpRight className="result-arrow" size={19} />
          </span>
        </button>
      </SheetTrigger>
      <SheetContent className="company-sheet w-full sm:max-w-[540px] overflow-y-auto">
        <div className="detail-eyebrow">
          <FileText size={16} /> COMPANY PROFILE
        </div>
        <div className="detail-icon">
          <Building2 size={30} strokeWidth={1.5} />
        </div>
        <SheetTitle className="detail-title">{company.name}</SheetTitle>
        <SheetDescription className="mt-3">
          Company information from the FileSure assessment dataset.
        </SheetDescription>
        <div className="mt-5">
          <StatusBadge status={company.status} />
        </div>
        <div className="cin-box">
          <span className="field-label">COMPANY IDENTIFICATION NUMBER</span>
          <strong>{company.company_number}</strong>
          <button onClick={copyNumber} className="copy-button">
            {copyFeedback.startsWith("CIN copied") ? <Check size={15} /> : <Copy size={15} />}
            {copyFeedback.startsWith("CIN copied") ? "Copied" : "Copy CIN"}
          </button>
          <span role="status" className="copy-feedback">
            {copyFeedback}
          </span>
        </div>
        <dl className="detail-fields">
          {Object.entries(company)
            .filter(([key]) => key !== "company_number" && key !== "name")
            .map(([key, value]) => (
              <div key={key}>
                <dt>{labels[key] || key.replace(/_/g, " ")}</dt>
                <dd>
                  {key === "incorporated"
                    ? dateLabel(value)
                    : key === "paid_up_capital_inr"
                      ? capitalLabel(value)
                      : value || (key === "old_name" ? "No previous name listed" : "Not provided")}
                  {key === "old_name" && value && (
                    <History size={15} className="inline ml-2 text-muted-foreground" />
                  )}
                </dd>
              </div>
            ))}
        </dl>
        <div className="detail-note">
          <Info size={17} />
          <p>
            This is an assessment dataset, not a live MCA record. Independently verify company
            information before making professional decisions.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
