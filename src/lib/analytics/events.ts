declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: string,
      params?: Record<string, string | number>,
    ) => void;
  }
}

export interface BuyClickEventInput {
  readonly templateSlug: string;
  readonly templateName: string;
}

export interface BeginCheckoutEventInput {
  readonly templateSlug: string;
  readonly value: number;
}

export interface OrderCreatedEventInput {
  readonly kodeOrder: string;
  readonly templateSlug: string;
  readonly totalBayar: number;
}

function sendGtagEvent(
  eventName: string,
  params: Record<string, string | number>,
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params);
}

export function trackBuyClick(input: BuyClickEventInput): void {
  sendGtagEvent("select_item", {
    item_id: input.templateSlug,
    item_name: input.templateName,
  });
}

export function trackBeginCheckout(input: BeginCheckoutEventInput): void {
  sendGtagEvent("begin_checkout", {
    currency: "IDR",
    value: input.value,
    item_id: input.templateSlug,
  });
}

export function trackOrderCreated(input: OrderCreatedEventInput): void {
  sendGtagEvent("purchase", {
    transaction_id: input.kodeOrder,
    currency: "IDR",
    value: input.totalBayar,
    item_id: input.templateSlug,
  });
}
