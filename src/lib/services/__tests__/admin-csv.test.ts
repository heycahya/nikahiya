import { describe, expect, it } from "vitest";
import { buildCsvDocument, escapeCsvCell } from "@/lib/domain/csv";

describe("admin CSV export helper", () => {
  it("prefixes UTF-8 BOM, escapes quotes, and neutralizes formula injection", () => {
    expect(escapeCsvCell('=cmd|" /C calc"!A0')).toBe('"\'=cmd|"" /C calc""!A0"');
    expect(escapeCsvCell("+6287723143269")).toBe('"\'+6287723143269"');
    expect(escapeCsvCell("-100")).toBe('"\'-100"');
    expect(escapeCsvCell("@nikahiya.id")).toBe('"\'@nikahiya.id"');
    expect(escapeCsvCell("Azure, Modern")).toBe('"Azure, Modern"');

    const doc = buildCsvDocument(["Nama", "Total"], [["=SUM(A1)", 219000]]);
    expect(doc.startsWith("\uFEFF")).toBe(true);
    expect(doc).toContain('"\'=SUM(A1)","219000"');
  });
});
