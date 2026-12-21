export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export type FooterSocialPlatform =
  | "WhatsApp"
  | "Gmail"
  | "Instagram"
  | "Facebook"
  | "Threads";

export interface FooterContactItem {
  readonly platform: FooterSocialPlatform;
  readonly value: string;
  readonly href: string | null;
  readonly external: boolean;
}

const DEFAULT_WHATSAPP_NUMBER = "6287723143269";

export const SITE_NAME = "Nikahiya.id";
export const SITE_TAGLINE = "Disambut Sebelum Datang.";
export const SITE_DESCRIPTION =
  "Undangan digital personal dengan nama tamu di sampul dan RSVP langsung, siap 2x24 jam setelah data lengkap, termasuk 2x revisi.";

export const SITE_ASSETS = {
  logoHorizontalTerracotta:
    "/assets/logo/horizontal/nikahiya-horizontal-terracotta-no-bg.svg",
  logoHorizontalCream:
    "/assets/logo/horizontal/nikahiya-horizontal-cream-no-bg.svg",
  logoSymbolTerracotta:
    "/assets/logo/symbol/nikahiya-logo-terracotta-no-bg.svg",
  heroMockupAzure: "/assets/images/hero-mockup-azure-modern.webp",
  heroMockupDualAzure: "/assets/images/hero-mockup-dual-azure-modern.webp",
  heroCoupleBride: "/assets/images/hero-couple-bride.webp",
  heroCoupleGroom: "/assets/images/hero-couple-groom.webp",
  ctaCouple1: "/assets/images/cta-couple-1.webp",
  ctaCouple2: "/assets/images/cta-couple-2.webp",
  ctaCouple3: "/assets/images/cta-couple-3.webp",
  ctaCouple4: "/assets/images/cta-couple-4.webp",
  ctaCouple3d: "/assets/images/cta-couple-3d.webp",
  minkaHero: "/assets/mascot/minka-pose-1-hero-bg.webp",
  minkaCta: "/assets/mascot/minka-pose-2-cta-bg.webp",
  coverAzureModern: "/assets/images/cover-azure-modern.webp",
  ogImage: "/assets/images/og-social-card.png",
  qrisImage: "/assets/images/qris-nikahiya.jpg",
  faviconIco: "/favicon.ico",
  faviconSvg: "/assets/icons/favicon.svg",
  favicon32: "/assets/icons/favicon-32.png",
  appleTouchIcon: "/assets/icons/apple-touch-icon.png",
  manifest: "/assets/icons/site.webmanifest",
} as const;

export const NAV_LINKS: readonly NavItem[] = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Produk", href: "/#produk" },
  { label: "Cara Order", href: "/#cara-order" },
  { label: "FAQ", href: "/#faq" },
] as const;

export const NAV_CONTACT_LINK: NavItem = {
  label: "Kontak",
  href: "/#footer",
};

export function getWhatsAppNumber(): string {
  const configured = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return configured && configured.length > 0
    ? configured
    : DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(
  themeName?: string,
  phoneNumber?: string,
): string {
  const trimmedTheme = themeName?.trim();
  const message = trimmedTheme
    ? `Halo kak, aku mau konsultasi dulu soal tema ${trimmedTheme} di Nikahiya.id.`
    : "Halo kak, aku mau konsultasi dulu soal undangan digital di Nikahiya.id.";
  const cleanedPhone = phoneNumber?.replace(/\D/g, "");
  const targetNumber =
    cleanedPhone && cleanedPhone.length > 0 ? cleanedPhone : getWhatsAppNumber();

  return `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
}

export const FOOTER_CONTACTS: readonly FooterContactItem[] = [
  {
    platform: "WhatsApp",
    value: "0877-2314-3269",
    href: buildWhatsAppUrl(),
    external: true,
  },
  {
    platform: "Gmail",
    value: "nikahiya.id@gmail.com",
    href: "mailto:nikahiya.id@gmail.com",
    external: false,
  },
  {
    platform: "Instagram",
    value: "@nikahiya.id",
    href: "https://instagram.com/nikahiya.id",
    external: true,
  },
  {
    platform: "Facebook",
    value: "Nikahiya ID",
    href: "https://www.facebook.com/profile.php?id=61597788742213",
    external: true,
  },
  {
    platform: "Threads",
    value: "@nikahiya.id",
    href: "https://www.threads.net/@nikahiya.id",
    external: true,
  },
] as const;

export const FOOTER_PAYMENT_NOTE = "Pembayaran via QRIS";
export const FOOTER_COPYRIGHT = "© 2026 Nikahiya.id";
export const FOOTER_CREDIT_TEXT = "Crafted with love & coffee";
export const FOOTER_MAKER = {
  label: "@heycahya",
  href: "https://instagram.com/heycahya",
} as const;
