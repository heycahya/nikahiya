import { describe, expect, it, vi } from "vitest";
import {
  buildInvoicePdfFilename,
  buildInvoicePdfPath,
} from "@/lib/domain/invoice";

vi.mock("server-only", () => ({}));

import { generateInvoicePdfBuffer } from "../invoice-pdf";

describe("invoice-pdf", () => {
  it("generates a valid PDF 1.4 buffer containing all mandatory invoice fields", () => {
    const buffer = generateInvoicePdfBuffer({
      nomorInvoice: "INV/NKH-2027-0001",
      kodeOrder: "NKH-2027-0001",
      dibuatPada: "2027-01-05T03:00:00Z",
      namaPelanggan: "Nadia (Putri) & Friends",
      namaMempelaiWanita: "Anin",
      namaMempelaiPria: "Raka",
      tanggalAcara: "2027-02-20",
      linkAktifSampai: "2028-02-20",
      tema: "Azure Modern",
      harga: 219000,
      potonganPromo: 19000,
      totalBayar: 200000,
      statusBayar: "lunas_terverifikasi",
    });

    const text = buffer.toString("latin1");
    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(text).toContain("xref");
    expect(text).toContain("INV/NKH-2027-0001");
    expect(text).toContain("NKH-2027-0001");
    expect(text).toContain("Nadia \\(Putri\\) & Friends");
    expect(text).toContain("Azure Modern");
    expect(text).toContain("Rp219.000");
    expect(text).toContain("-Rp19.000");
    expect(text).toContain("Rp200.000");
    expect(text).toContain("Lunas / Terverifikasi");
    expect(text).toContain("QRIS");
    expect(buildInvoicePdfFilename("NKH-2027-0001")).toBe(
      "INV-NKH-2027-0001.pdf",
    );
    expect(
      buildInvoicePdfPath("NKH-2027-0001", "a".repeat(32)),
    ).toBe(`/api/orders/NKH-2027-0001/invoice.pdf?token=${"a".repeat(32)}`);
  });
});
