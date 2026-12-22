import { afterEach, describe, expect, it, vi } from "vitest";
import {
  trackBeginCheckout,
  trackBuyClick,
  trackOrderCreated,
} from "../events";

describe("analytics events", () => {
  afterEach(() => {
    delete window.gtag;
  });

  it("no-ops safely when gtag is unavailable", () => {
    expect(() =>
      trackBuyClick({ templateSlug: "01-azure-modern", templateName: "Azure Modern" }),
    ).not.toThrow();
    expect(() =>
      trackBeginCheckout({ templateSlug: "01-azure-modern", value: 219000 }),
    ).not.toThrow();
    expect(() =>
      trackOrderCreated({
        kodeOrder: "NKH-2026-0001",
        templateSlug: "01-azure-modern",
        totalBayar: 219000,
      }),
    ).not.toThrow();
  });

  it("sends minimal non-PII checkout events via gtag", () => {
    const gtag = vi.fn();
    window.gtag = gtag;

    trackBuyClick({ templateSlug: "01-azure-modern", templateName: "Azure Modern" });
    expect(gtag).toHaveBeenLastCalledWith("event", "select_item", {
      item_id: "01-azure-modern",
      item_name: "Azure Modern",
    });

    trackBeginCheckout({ templateSlug: "01-azure-modern", value: 219000 });
    expect(gtag).toHaveBeenLastCalledWith("event", "begin_checkout", {
      currency: "IDR",
      value: 219000,
      item_id: "01-azure-modern",
    });

    trackOrderCreated({
      kodeOrder: "NKH-2026-0001",
      templateSlug: "01-azure-modern",
      totalBayar: 199000,
    });
    expect(gtag).toHaveBeenLastCalledWith("event", "purchase", {
      transaction_id: "NKH-2026-0001",
      currency: "IDR",
      value: 199000,
      item_id: "01-azure-modern",
    });
  });
});
