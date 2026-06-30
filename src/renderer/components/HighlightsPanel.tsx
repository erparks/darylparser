import type { ParseFinancialHighlightsResult } from "../../parser/types";

type HighlightsPanelProps = {
  result: ParseFinancialHighlightsResult | null;
  title?: string;
};

function formatCurrency(value: number | null): string {
  if (value === null) {
    return "Not found";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

export function HighlightsPanel({ result, title = "Key Financial Highlights" }: HighlightsPanelProps) {
  if (!result) {
    return (
      <section className="panel">
        <h2>{title}</h2>
        <p className="helper-text">Parse a file to see highlighted values and source context.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>{title}</h2>
      <p className="helper-text">
        <strong>File:</strong> {result.filePath}
      </p>
      <div className="highlights-grid">
        {result.highlights.map((item) => (
          <article key={item.key} className="highlight-card">
            <div className="highlight-header">
              <h3>{item.label}</h3>
              <span className={`confidence confidence-${item.confidence}`}>{item.confidence}</span>
            </div>
            <p className="highlight-value">{formatCurrency(item.value)}</p>
            <p className="meta">
              <strong>Page:</strong> {item.pageHint ?? "N/A"}
            </p>
            <p className="meta">
              <strong>Source:</strong> {item.sourceLine ?? "No matching line found"}
            </p>
            {item.warning ? <p className="warning">{item.warning}</p> : null}
          </article>
        ))}
      </div>

      {result.missingFields.length > 0 ? (
        <p className="warning">
          Missing fields:{" "}
          {result.missingFields.map((field) => field.replace(/[A-Z]/g, (letter) => ` ${letter}`).trim()).join(", ")}
        </p>
      ) : (
        <p className="success">All target fields were found.</p>
      )}
    </section>
  );
}
