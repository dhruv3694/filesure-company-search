import {
  Building2,
  Search,
  ArrowRight,
  ScanSearch,
  History,
  Fingerprint,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
export function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-label="Loading company dataset">
      <span className="sr-only">Loading company dataset…</span>
      {[0, 1, 2].map((index) => (
        <div className="skeleton-row" key={index}>
          <span className="skeleton-avatar" />
          <div>
            <span className="skeleton-line" />
            <span className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
export function InitialState({
  examples,
  onExample,
}: {
  examples: string[];
  onExample: (query: string) => void;
}) {
  return (
    <div className="initial-state">
      <div className="search-illustration" aria-hidden="true">
        <span className="illustration-orbit" />
        <span className="illustration-card">
          <Building2 size={36} strokeWidth={1.35} />
          <span />
          <span />
        </span>
        <span className="illustration-search">
          <Search size={23} strokeWidth={1.8} />
        </span>
        <span className="illustration-spark spark-one" />
        <span className="illustration-spark spark-two" />
      </div>
      <h2>Your next company search starts here.</h2>
      <p>
        Enter a company name, a previous name, or a CIN.
        <br className="hidden sm:block" /> We’ll help you find the right match — even with a typo.
      </p>
      <div className="examples">
        <span>Try a search</span>
        {examples.map((example) => (
          <button onClick={() => onExample(example)} key={example}>
            {example}
            <ArrowRight size={13} />
          </button>
        ))}
      </div>
      <div className="search-features">
        <div>
          <ScanSearch size={20} strokeWidth={1.6} />
          <strong>A little typo? No problem.</strong>
          <p>Smart matching looks beyond spelling.</p>
        </div>
        <div>
          <History size={20} strokeWidth={1.6} />
          <strong>New name. Same company.</strong>
          <p>Search previous names, too.</p>
        </div>
        <div>
          <Fingerprint size={20} strokeWidth={1.6} />
          <strong>Go straight to the source.</strong>
          <p>Use a CIN for a precise match.</p>
        </div>
      </div>
    </div>
  );
}
export function NoResults({
  tooLong,
  invalid,
  onReset,
  hasFilters,
}: {
  tooLong: boolean;
  invalid: boolean;
  hasFilters: boolean;
  onReset: () => void;
}) {
  return (
    <div className="no-results">
      <span className="empty-icon">
        <Search size={28} />
      </span>
      <h2>
        {tooLong
          ? "Let’s make that search a little shorter."
          : invalid
            ? "Start with a name or company number."
            : "No companies found. Let’s try again."}
      </h2>
      <p>
        {tooLong
          ? "Please keep your search to 200 characters or fewer."
          : invalid
            ? "Enter at least one letter or number to search the dataset."
            : "Check the spelling, try a shorter name, or search by CIN."}
        {hasFilters && " Removing filters may help broaden your results."}
      </p>
      <button className="primary-button" onClick={onReset}>
        <RotateCcw size={15} />
        Clear search & filters
      </button>
    </div>
  );
}
export function DataError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="no-results" role="alert">
      <span className="empty-icon">
        <AlertCircle size={28} />
      </span>
      <h2>The company dataset couldn’t load.</h2>
      <p>{message}</p>
      <p>
        Restore the original file at <code>public/data/companies.csv</code> and run data validation.
      </p>
      <button className="primary-button" onClick={onRetry}>
        <RotateCcw size={15} />
        Try again
      </button>
    </div>
  );
}
