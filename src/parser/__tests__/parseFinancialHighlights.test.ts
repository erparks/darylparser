import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseFinancialHighlightsFromPages } from "../parseFinancialHighlights";

function loadFixturePages() {
  const fixturePath = join(process.cwd(), "src/parser/fixtures/input-sample.txt");
  const fixture = readFileSync(fixturePath, "utf8");
  const chunks = fixture.split("=== PAGE ").filter(Boolean);

  return chunks.map((chunk) => {
    const [header, ...bodyParts] = chunk.split("===\n");
    const pageNumber = Number(header.trim());
    return {
      pageNumber,
      text: bodyParts.join("===\n").trim()
    };
  });
}

describe("parseFinancialHighlightsFromPages", () => {
  it("extracts all required core financial fields", () => {
    const pages = loadFixturePages();
    const result = parseFinancialHighlightsFromPages("fixture.pdf", pages);

    expect(result.missingFields).toHaveLength(0);
    expect(result.highlights).toHaveLength(8);

    const byKey = Object.fromEntries(result.highlights.map((item) => [item.key, item]));
    expect(byKey.totalAssets.value).toBe(148130.77);
    expect(byKey.totalCurrentLiabilities.value).toBe(111290.57);
    expect(byKey.totalMemberEquity.value).toBe(-3251.8);
    expect(byKey.totalLiabilitiesAndEquity.value).toBe(148130.77);
    expect(byKey.netRevenues.value).toBe(40412.64);
    expect(byKey.grossMargin.value).toBe(36315.21);
    expect(byKey.totalOperatingExpenses.value).toBe(32025.28);
    expect(byKey.netIncome.value).toBe(4156.36);
  });
});
