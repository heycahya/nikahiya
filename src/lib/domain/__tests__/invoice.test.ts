import { describe, expect, it } from "vitest";
import {
  buildInvoiceSnapshot,
  buildTrackingPath,
  formatInvoiceDate,
} from "../invoice";

describe("invoice domain logic", () => {
  it("builds consistent invoice snapshot matching copy.md fields", () => {
    const snapshot = buildInvoiceSnapshot({
      nomorInvoice: "INV/NKH-2027-0001",
      dibuatPada: "2027-01-05T18:00:00Z",
      namaPelanggan: "Anin Putri",
      tema: "Azure Modern",
      harga: 219000,
      potonganPromo: 19000,
      totalBayar: 200000,
      statusBayar: "lunas_terverifikasi",
    });

    expect(snapshot).toEqual({
      nomorInvoice: "INV/NKH-2027-0001",
      tanggal: "6 Januari 2027",
      namaPelanggan: "Anin Putri",
      tema: "Azure Modern",
      harga: 219000,
      hargaLabel: "Rp219.000",
      potonganPromo: 19000,
      potonganPromoLabel: "Rp19.000",
      totalBayar: 200000,
      totalBayarLabel: "Rp200.000",
      statusBayar: "lunas_terverifikasi",
      statusBayarLabel: "Lunas / Terverifikasi",
    });
  });

  it("rejects mismatched totals, invalid invoice numbers, and builds tracking path", () => {
    expect(() =>
      buildInvoiceSnapshot({
        nomorInvoice: "BAD",
        dibuatPada: "2027-01-05T00:00:00Z",
        namaPelanggan: "Anin",
        tema: "Azure Modern",
        harga: 219000,
        potonganPromo: 0,
        totalBayar: 219000,
        statusBayar: "menunggu_pembayaran",
      }),
    ).toThrow();

    expect(() =>
      buildInvoiceSnapshot({
        nomorInvoice: "INV/NKH-2027-0001",
        dibuatPada: "2027-01-05T00:00:00Z",
        namaPelanggan: "Anin",
        tema: "Azure Modern",
        harga: 219000,
        potonganPromo: 10000,
        totalBayar: 219000,
        statusBayar: "menunggu_pembayaran",
      }),
    ).toThrow();

    expect(() => formatInvoiceDate("invalid")).toThrow();
    expect(buildTrackingPath("NKH-2027-0001", "a".repeat(32))).toBe(
      `/order/NKH-2027-0001?token=${"a".repeat(32)}`,
    );
  });
});
