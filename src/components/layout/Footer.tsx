import Image from "next/image";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  FOOTER_CONTACTS,
  FOOTER_COPYRIGHT,
  FOOTER_CREDIT_TEXT,
  FOOTER_MAKER,
  FOOTER_PAYMENT_NOTE,
  NAV_LINKS,
  SITE_ASSETS,
  SITE_NAME,
  SITE_TAGLINE,
  type FooterSocialPlatform,
} from "@/config/site";

function ContactChannelIcon({
  platform,
}: {
  readonly platform: FooterSocialPlatform;
}) {
  if (platform === "Gmail") {
    return (
      <MaterialIcon
        name="mail"
        className="text-[18px] text-[var(--color-on-dark-soft)]"
      />
    );
  }

  if (platform === "WhatsApp") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-[var(--color-on-dark-soft)]"
      >
        <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5Z" />
        <path d="M9.5 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .5-.1.7l-.5.6c.5 1 1.4 1.8 2.4 2.4l.6-.5c.2-.2.5-.2.7-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.4.4-2.5 0-1.9-.7-3.6-2.4-4.3-4.3-.4-1.1-.3-2 0-2.5Z" />
      </svg>
    );
  }

  if (platform === "Instagram") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-[var(--color-on-dark-soft)]"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (platform === "Facebook") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-[var(--color-on-dark-soft)]"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3V2Z" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-[var(--color-on-dark-soft)]"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer
      id="footer"
      className="bg-[var(--color-surface-dark)] text-[var(--color-on-dark)]"
    >
      <div className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <Link
              href="/#beranda"
              aria-label={`${SITE_NAME} - Kembali ke Beranda`}
              className="inline-flex min-h-[44px] items-center"
            >
              <Image
                src={SITE_ASSETS.logoHorizontalCream}
                alt={SITE_NAME}
                width={120}
                height={36}
                className="h-9 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-xs text-[15px] leading-[1.6] text-[var(--color-on-dark-soft)]">
              {SITE_TAGLINE}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-white/15 bg-[var(--color-surface-dark-elevated)] px-3.5 py-2 font-[family-name:var(--font-display)] text-[13px] font-medium text-[var(--color-on-dark)]">
              <MaterialIcon
                name="qr_code_2"
                className="text-[17px] text-[var(--color-accent-clay)]"
              />
              <span>{FOOTER_PAYMENT_NOTE}</span>
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-[family-name:var(--font-display)] text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-dark-soft)]">
              Navigasi
            </h2>
            <ul className="mt-2.5 flex flex-col">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center text-[14px] font-medium text-[var(--color-on-dark)] transition-colors hover:text-[var(--color-accent-clay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-[family-name:var(--font-display)] text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-dark-soft)]">
              Kontak
            </h2>
            <ul className="mt-2.5 flex flex-col text-[14px]">
              {FOOTER_CONTACTS.map((contact) => (
                <li
                  key={contact.platform}
                  className="flex flex-wrap items-center gap-2"
                >
                  <ContactChannelIcon platform={contact.platform} />
                  <span className="min-w-[78px] text-[var(--color-on-dark-soft)]">
                    {contact.platform}:
                  </span>
                  {contact.href ? (
                    <a
                      href={contact.href}
                      target={contact.external ? "_blank" : undefined}
                      rel={contact.external ? "noopener noreferrer" : undefined}
                      aria-label={`${contact.platform}: ${contact.value}${
                        contact.external ? " (membuka tab baru)" : ""
                      }`}
                      className="inline-flex min-h-[44px] min-w-0 break-all items-center font-medium text-[var(--color-on-dark)] underline decoration-white/50 underline-offset-4 transition-colors hover:text-[var(--color-accent-clay)] hover:decoration-[var(--color-accent-clay)]"
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <span className="inline-flex min-h-[44px] min-w-0 break-all items-center font-medium text-[var(--color-on-dark)]">
                      {contact.value}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1 border-t border-white/10 pt-6 text-[13px] text-[var(--color-on-dark-soft)] sm:flex-row sm:items-center sm:justify-between">
          <p>{FOOTER_COPYRIGHT}</p>
          <p className="flex flex-wrap items-center gap-1">
            <span>{FOOTER_CREDIT_TEXT} · by</span>
            <a
              href={FOOTER_MAKER.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold text-[var(--color-on-dark)] underline decoration-white/50 underline-offset-4 transition-colors hover:text-[var(--color-accent-clay)]"
            >
              {FOOTER_MAKER.label}
              <span className="sr-only"> (membuka tab baru)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
