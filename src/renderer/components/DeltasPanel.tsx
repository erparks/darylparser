import type { MetricDelta } from "../../parser/types";

type DeltasPanelProps = {
  deltas: MetricDelta[];
};

function formatCurrency(value: number | null): string {
  if (value === null) {
    return "N/A";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function deltaClass(delta: number | null): string {
  if (delta === null || delta === 0) {
    return "neutral";
  }
  return delta > 0 ? "positive" : "negative";
}

export function DeltasPanel({ deltas }: DeltasPanelProps) {
  if (deltas.length === 0) {
    return (
      <section className="panel">
        <h2>Metric Deltas</h2>
        <p className="helper-text">Select at least two PDFs to compute deltas.</p>
      </section>
    );
  }

  const example = deltas[0];

  return (
    <section className="panel">
      <h2>Metric Deltas</h2>
      <p className="helper-text">
        Comparing <strong>{example.baseFilePath}</strong> to <strong>{example.compareFilePath}</strong>
      </p>
      <div className="deltas-grid">
        {deltas.map((delta) => (
          <article key={delta.key} className="delta-card">
            <h3>{delta.label}</h3>
            <p className={`delta-value ${deltaClass(delta.delta)}`}>{formatCurrency(delta.delta)}</p>
            <p className="meta">
              <strong>Base:</strong> {formatCurrency(delta.baseValue)}
            </p>
            <p className="meta">
              <strong>Compare:</strong> {formatCurrency(delta.compareValue)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
