export type FinancialFieldKey =
  | "totalAssets"
  | "totalCurrentLiabilities"
  | "totalMemberEquity"
  | "totalLiabilitiesAndEquity"
  | "netRevenues"
  | "grossMargin"
  | "totalOperatingExpenses"
  | "netIncome";

export interface PdfPageText {
  pageNumber: number;
  text: string;
}

export interface ParsedHighlight {
  key: FinancialFieldKey;
  label: string;
  value: number | null;
  valueText: string | null;
  pageHint: number | null;
  sourceLine: string | null;
  confidence: "high" | "medium" | "low";
  warning?: string;
}

export interface ParseFinancialHighlightsResult {
  filePath: string;
  extractedAt: string;
  highlights: ParsedHighlight[];
  missingFields: FinancialFieldKey[];
}

export interface MetricDelta {
  key: FinancialFieldKey;
  label: string;
  baseFilePath: string;
  compareFilePath: string;
  baseValue: number | null;
  compareValue: number | null;
  delta: number | null;
}
