import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import {
  ShieldCheck,
  Search,
  X,
  SlidersHorizontal,
  ArrowDownUp,
  ArrowRight,
  Database,
  ChevronLeft,
  ChevronRight,
  Check,
  Info,
} from "lucide-react";
import { companiesQuery } from "@/lib/company-data";
import { createCompanySearch, normalize } from "@/lib/company-search";
import { Choice, Filters } from "@/components/company-controls";
import { CompanyResult } from "@/components/company-result";
import { InitialState, LoadingState, NoResults, DataError } from "@/components/search-states";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";

const searchSchema = z.object({
  q: z.string().optional(),
  state: z.string().optional(),
  status: z.string().optional(),
  sort: z.string().optional(),
  page: z.number().optional(),
});
const description =
  "Find companies by current name, previous name or CIN. Typo-tolerant search across the FileSure company assessment dataset.";
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(companiesQuery),
  pendingComponent: () => (
    <PageFrame>
      <LoadingState />
    </PageFrame>
  ),
  errorComponent: ({ error, reset }) => {
    const router = useRouter();
    return (
      <PageFrame>
        <DataError
          message={error instanceof Error ? error.message : "The local dataset is unavailable."}
          onRetry={() => {
            void router.invalidate();
            reset();
          }}
        />
      </PageFrame>
    );
  },
  head: () => ({
    meta: [
      { title: "FileSure Company Search" },
      { name: "description", content: description },
      { property: "og:title", content: "FileSure Company Search" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to company search
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a href="/" className="wordmark" aria-label="FileSure home">
            <span className="brand-symbol">
              <ShieldCheck size={22} strokeWidth={1.8} />
            </span>
            File<span>Sure</span>
            <span className="wordmark-dot">.</span>
          </a>
          <span className="nav-divider" />
          <span className="nav-label">Company search</span>
          <span className="header-note">
            <span className="live-dot" />A clearer way to find companies
          </span>
        </div>
      </header>
      <main id="main" className="main-container">
        <section className="hero">
          <div className="eyebrow">
            <span /> CLARITY STARTS WITH THE RIGHT MATCH
          </div>
          <h1>
            Find the right company.
            <br />
            <span>Every time.</span>
          </h1>
          <p>
            One search. Current names, past names, and company numbers.
            <br className="hidden sm:block" /> Built for the details that matter.
          </p>
        </section>
        {children}
        <div className="dataset-note">
          <Database size={15} />
          <span>
            600 companies<span className="context-separator">·</span>10 states
            <span className="context-separator">·</span>One searchable dataset
          </span>
          <span className="local-note">
            <Check size={13} /> Searches stay in your browser
          </span>
        </div>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span className="footer-brand">
            <ShieldCheck size={16} />
            FileSure<span className="footer-divider">/</span>
            <span>Confidence in every detail.</span>
          </span>
          <span className="assessment-tag">ASSESSMENT EDITION</span>
        </div>
        <p>Sample assessment data only. Not a live MCA registry or official legal advice.</p>
      </footer>
    </div>
  );
}
function Index() {
  const { data: companies } = useSuspenseQuery(companiesQuery);
  const params = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = (params.q ?? "").slice(0, 1000);
  const state = params.state ?? "";
  const status = params.status ?? "";
  const sort = ["name", "newest", "oldest"].includes(params.sort ?? "")
    ? (params.sort ?? "best")
    : "best";
  const [debounced, setDebounced] = useState(q);
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setReady(true);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q), 180);
    return () => window.clearTimeout(timer);
  }, [q]);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable);
      if (
        (event.key === "/" && !editing) ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const search = useMemo(() => createCompanySearch(companies), [companies]);
  const results = useMemo(
    () => search(debounced, { state, status, sort }),
    [search, debounced, state, status, sort],
  );
  const hasFilters = Boolean(state || status);
  const initial = !q.trim() && !hasFilters;
  const pageSize = 15;
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.max(
    1,
    Math.min(pageCount, Number.isFinite(params.page) ? Math.floor(params.page ?? 1) : 1),
  );
  const examples = useMemo(
    () => [
      ...new Set(
        [
          companies[1]?.name.split(" ")[0],
          companies[0]?.name.split(" ")[0],
          companies
            .find((company) => company.old_name)
            ?.old_name.split(" ")
            .slice(0, 2)
            .join(" "),
        ].filter((value): value is string => Boolean(value)),
      ),
    ],
    [companies],
  );
  function update(values: Partial<z.infer<typeof searchSchema>>) {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, ...values, page: 1 }),
      replace: true,
      resetScroll: false,
    });
  }
  function reset() {
    void navigate({ to: ".", search: {}, replace: true, resetScroll: false });
    inputRef.current?.focus();
  }
  const filters = (
    <Filters
      companies={companies}
      state={state}
      status={status}
      onState={(value) => update({ state: value })}
      onStatus={(value) => update({ status: value })}
    />
  );
  return (
    <PageFrame>
      <section className="search-workspace" aria-label="Company search">
        <div className="search-input-area">
          <label className="search-label" htmlFor="company-search">
            Find a company
          </label>
          <div className="search-box">
            <Search size={22} strokeWidth={1.7} />
            <input
              ref={inputRef}
              id="company-search"
              type="search"
              autoComplete="off"
              maxLength={1000}
              placeholder="Search company name, previous name, or CIN…"
              value={q}
              onChange={(event) => update({ q: event.target.value })}
              aria-describedby="search-helper"
            />
            {q ? (
              <button
                aria-label="Clear search"
                className="clear-input"
                onClick={() => {
                  update({ q: "" });
                  inputRef.current?.focus();
                }}
              >
                <X size={18} />
              </button>
            ) : (
              <kbd aria-hidden="true">/</kbd>
            )}
            <button
              className="search-submit"
              onClick={() => {
                setDebounced(q);
                inputRef.current?.focus();
              }}
              aria-label="Search companies"
              disabled={!ready}
            >
              <span>Search</span>
              <ArrowRight size={17} />
            </button>
          </div>
          <p id="search-helper">
            <Info size={13} />A name change or a small typo won’t stand in your way.
          </p>
        </div>
        <div className="filter-bar">
          <div className="desktop-filters">{filters}</div>
          <div className="mobile-filters">
            <Sheet>
              <SheetTrigger asChild>
                <button className="outline-button">
                  <SlidersHorizontal size={16} />
                  Filters
                  {hasFilters && (
                    <span className="filter-count">
                      {Number(Boolean(state)) + Number(Boolean(status))}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent className="filter-sheet w-full sm:max-w-sm">
                <SheetTitle>Refine your search</SheetTitle>
                <SheetDescription className="mt-2">
                  Choose a registered state and company status.
                </SheetDescription>
                <div className="mt-8">{filters}</div>
                <button
                  onClick={() => update({ state: "", status: "" })}
                  className="text-button mt-6"
                >
                  Clear filters
                </button>
                <SheetClose asChild>
                  <button className="primary-button mt-6 w-full">
                    Show results
                    <ArrowRight size={16} />
                  </button>
                </SheetClose>
              </SheetContent>
            </Sheet>
          </div>
          <span className="filter-bar-hint">Less searching. More certainty.</span>
          {hasFilters && (
            <button className="text-button" onClick={() => update({ state: "", status: "" })}>
              Reset filters
              <X size={13} />
            </button>
          )}
        </div>
      </section>
      <section className="results-section" aria-label="Search results" aria-busy={q !== debounced}>
        <div className="results-toolbar">
          <div className="result-count" role="status" aria-live="polite">
            {initial ? (
              <>
                <span className="ready-dot" />
                Ready when you are
              </>
            ) : (
              <>
                <strong>{results.length}</strong> {results.length === 1 ? "company" : "companies"}{" "}
                found{q !== debounced && <span className="searching-label"> · Searching…</span>}
              </>
            )}
          </div>
          <div className="sort-control">
            <ArrowDownUp size={14} />
            <Choice
              label="Sort results"
              value={sort}
              onChange={(value) => update({ sort: value })}
              options={[
                { value: "best", label: "Best match" },
                { value: "name", label: "Name A–Z" },
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
              ]}
            />
          </div>
        </div>
        {hasFilters && (
          <div className="active-filters">
            {state && (
              <button
                onClick={() => update({ state: "" })}
                aria-label={`Remove ${state} state filter`}
              >
                {state}
                <X size={12} />
              </button>
            )}
            {status && (
              <button
                onClick={() => update({ status: "" })}
                aria-label={`Remove ${status} status filter`}
              >
                {status}
                <X size={12} />
              </button>
            )}
          </div>
        )}
        {initial ? (
          <InitialState examples={examples} onExample={(value) => update({ q: value })} />
        ) : results.length ? (
          <>
            <div className="results-list">
              {results.slice((page - 1) * pageSize, page * pageSize).map((result) => (
                <CompanyResult
                  key={result.company.company_number}
                  result={result}
                  query={debounced}
                />
              ))}
            </div>
            <div className="pagination">
              <span>
                Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} of{" "}
                {results.length}
              </span>
              <div>
                <button
                  className="pagination-button"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => {
                    void navigate({
                      to: ".",
                      search: (previous) => ({ ...previous, page: page - 1 }),
                      resetScroll: false,
                    });
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <span>
                  Page {page} of {pageCount}
                </span>
                <button
                  className="pagination-button"
                  aria-label="Next page"
                  disabled={page >= pageCount}
                  onClick={() => {
                    void navigate({
                      to: ".",
                      search: (previous) => ({ ...previous, page: page + 1 }),
                      resetScroll: false,
                    });
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <NoResults
            tooLong={q.length > 200}
            invalid={Boolean(q.trim()) && !normalize(q)}
            hasFilters={hasFilters}
            onReset={reset}
          />
        )}
      </section>
    </PageFrame>
  );
}
