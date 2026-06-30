import type { MetricDelta, ParseFinancialHighlightsResult } from "./types.js";

export function calculateDeltas(results: ParseFinancialHighlightsResult[]): MetricDelta[] {
  if (results.length < 2) {
    return [];
  }

  const base = results[0];
  const compare = results[results.length - 1];

  return base.highlights.map((baseMetric) => {
    const compareMetric = compare.highlights.find((item) => item.key === baseMetric.key);
    const hasValues = baseMetric.value !== null && compareMetric?.value !== null;

    return {
      key: baseMetric.key,
      label: baseMetric.label,
      baseFilePath: base.filePath,
      compareFilePath: compare.filePath,
      baseValue: baseMetric.value,
      compareValue: compareMetric?.value ?? null,
      delta: hasValues ? (compareMetric?.value ?? 0) - (baseMetric.value ?? 0) : null
    };
  });
}
