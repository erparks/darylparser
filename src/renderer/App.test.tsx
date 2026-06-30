import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";
import type { ParseFinancialHighlightsResult } from "../parser/types";

const parseResult: ParseFinancialHighlightsResult = {
  filePath: "/tmp/input.pdf",
  extractedAt: new Date().toISOString(),
  missingFields: [],
  highlights: [
    {
      key: "totalAssets",
      label: "Total Assets",
      value: 148130.77,
      valueText: "148,130.77",
      pageHint: 2,
      sourceLine: "TOTAL ASSETS $ 148,130.77",
      confidence: "high"
    },
    {
      key: "totalCurrentLiabilities",
      label: "Total Current Liabilities",
      value: 111290.57,
      valueText: "111,290.57",
      pageHint: 2,
      sourceLine: "TOTAL CURRENT LIABILITIES $ 111,290.57",
      confidence: "high"
    },
    {
      key: "totalMemberEquity",
      label: "Total Member Equity",
      value: -3251.8,
      valueText: "(3,251.80)",
      pageHint: 2,
      sourceLine: "TOTAL MEMBER EQUITY (3,251.80)",
      confidence: "high"
    },
    {
      key: "totalLiabilitiesAndEquity",
      label: "Total Liabilities and Equity",
      value: 148130.77,
      valueText: "148,130.77",
      pageHint: 2,
      sourceLine: "TOTAL LIABILITIES AND EQUITY $ 148,130.77",
      confidence: "high"
    },
    {
      key: "netRevenues",
      label: "Net Revenues",
      value: 40412.64,
      valueText: "40,412.64",
      pageHint: 5,
      sourceLine: "* NET REVENUES 40,412.64 100.0",
      confidence: "high"
    },
    {
      key: "grossMargin",
      label: "Gross Margin",
      value: 36315.21,
      valueText: "36,315.21",
      pageHint: 5,
      sourceLine: "* GROSS MARGIN 36,315.21 89.9",
      confidence: "high"
    },
    {
      key: "totalOperatingExpenses",
      label: "Total Operating Expenses",
      value: 32025.28,
      valueText: "32,025.28",
      pageHint: 5,
      sourceLine: "* TOTAL OPERATING EXPENSES 32,025.28 79.2",
      confidence: "high"
    },
    {
      key: "netIncome",
      label: "Net Income",
      value: 4156.36,
      valueText: "4,156.36",
      pageHint: 5,
      sourceLine: "* NET INCOME $ 4,156.36",
      confidence: "high"
    }
  ]
};

describe("App", () => {
  it("runs select -> parse -> render flow", async () => {
    const openPdfs = vi.fn().mockResolvedValue(["/tmp/base.pdf", "/tmp/compare.pdf"]);
    const parsePdf = vi.fn().mockResolvedValue(parseResult);
    const parsePdfs = vi.fn().mockResolvedValue([
      parseResult,
      { ...parseResult, filePath: "/tmp/compare.pdf", highlights: parseResult.highlights.map((item) => ({ ...item, value: item.value === null ? null : item.value + 10 })) }
    ]);
    window.electronAPI = { openPdfs, parsePdf, parsePdfs };

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Select PDFs" }));
    expect(await screen.findByText("Selected:")).toBeInTheDocument();
    expect(await screen.findByText("/tmp/base.pdf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Parse and Compare" }));

    expect((await screen.findAllByText("Total Assets")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("$148,130.77")).length).toBeGreaterThan(0);
    expect(await screen.findByText("Metric Deltas")).toBeInTheDocument();
    expect(parsePdfs).toHaveBeenCalledWith(["/tmp/base.pdf", "/tmp/compare.pdf"]);
  });
});
