import { extractPdfTextByPage } from "./extractPdfText.js";
import type {
  FinancialFieldKey,
  ParseFinancialHighlightsResult,
  ParsedHighlight,
  PdfPageText
} from "./types.js";

type FieldConfig = {
  key: FinancialFieldKey;
  label: string;
  aliases: string[];
};

const FIELD_CONFIGS: FieldConfig[] = [
  { key: "totalAssets", label: "Total Assets", aliases: ["TOTAL ASSETS"] },
  {
    key: "totalCurrentLiabilities",
    label: "Total Current Liabilities",
    aliases: ["TOTAL CURRENT LIABILITIES", "TOTAL CURRENTLIABILITIES"]
  },
  { key: "totalMemberEquity", label: "Total Member Equity", aliases: ["TOTAL MEMBER EQUITY", "TOTAL EQUITY"] },
  {
    key: "totalLiabilitiesAndEquity",
    label: "Total Liabilities and Equity",
    aliases: ["TOTAL LIABILITIES AND EQUITY", "TOTAL LIABILITIES AND + EQUITY"]
  },
  { key: "netRevenues", label: "Net Revenues", aliases: ["NET REVENUES"] },
  { key: "grossMargin", label: "Gross Margin", aliases: ["GROSS MARGIN"] },
  { key: "totalOperatingExpenses", label: "Total Operating Expenses", aliases: ["TOTAL OPERATING EXPENSES"] },
  { key: "netIncome", label: "Net Income", aliases: ["NET INCOME"] }
];

const currencyRegex = /\(?\$?\s*-?[\d,]+(?:\.\d{2})?\)?/g;

function normalizeLabel(value: string): string {
  return value.toUpperCase().replace(/\s+/g, " ").trim();
}

function parseNumericValue(raw: string): number | null {
  const cleaned = raw.replace(/\$/g, "").replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) {
    return null;
  }
  const isNegative = cleaned.startsWith("(") && cleaned.endsWith(")");
  const numeric = Number(cleaned.replace(/[()]/g, ""));
  if (Number.isNaN(numeric)) {
    return null;
  }
  return isNegative ? -numeric : numeric;
}

function confidenceForMatch(line: string, alias: string): ParsedHighlight["confidence"] {
  const normalizedLine = normalizeLabel(line);
  if (normalizedLine.includes(`$`) || normalizedLine.includes(alias)) {
    return "high";
  }
  return "medium";
}

function parseFromPages(pages: PdfPageText[]): ParsedHighlight[] {
  const highlights: ParsedHighlight[] = [];

  for (const field of FIELD_CONFIGS) {
    let found: ParsedHighlight | null = null;

    for (const page of pages) {
      const lines = page.text.split("\n");

      for (const line of lines) {
        const normalizedLine = normalizeLabel(line);
        const matchedAlias = field.aliases.find((alias) => normalizedLine.includes(alias));
        if (!matchedAlias) {
          continue;
        }

        const amountMatches = Array.from(line.matchAll(currencyRegex)).map((match) => match[0]);
        if (amountMatches.length === 0) {
          continue;
        }

        // Top-line summary rows can contain multiple amounts (e.g. current and YTD).
        // Use the first amount for consistent highlight extraction.
        const valueText = amountMatches[0].trim();
        const parsedValue = parseNumericValue(valueText);

        found = {
          key: field.key,
          label: field.label,
          value: parsedValue,
          valueText,
          pageHint: page.pageNumber,
          sourceLine: line.trim(),
          confidence: confidenceForMatch(line, matchedAlias)
        };
        break;
      }

      if (found) {
        break;
      }
    }

    if (!found) {
      highlights.push({
        key: field.key,
        label: field.label,
        value: null,
        valueText: null,
        pageHint: null,
        sourceLine: null,
        confidence: "low",
        warning: "Field not found in the parsed PDF text."
      });
      continue;
    }

    highlights.push(found);
  }

  return highlights;
}

export async function parseFinancialHighlights(filePath: string): Promise<ParseFinancialHighlightsResult> {
  const pages = await extractPdfTextByPage(filePath);
  return parseFinancialHighlightsFromPages(filePath, pages);
}

export function parseFinancialHighlightsFromPages(
  filePath: string,
  pages: PdfPageText[]
): ParseFinancialHighlightsResult {
  const highlights = parseFromPages(pages);
  const missingFields = highlights.filter((item) => item.value === null).map((item) => item.key);

  return {
    filePath,
    extractedAt: new Date().toISOString(),
    highlights,
    missingFields
  };
}
