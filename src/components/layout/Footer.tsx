import Image from "next/image";
import Link from "next/link";
import {
  FOOTER_CONTACTS,
  FOOTER_COPYRIGHT,
  FOOTER_PAYMENT_NOTE,
  NAV_LINKS,
  SITE_ASSETS,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/config/site";

export function Footer() {
  return (
    <footer
      id="footer"
      className="bg-[var(--color-surface-dark)] text-[var(--color-on-dark)]"
    >
      <div className="container-page py-12 md:py-14">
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
                width={128}
                height={38}
                loading="eager"
                className="h-9 w-auto"
              />
            </Link>
            <p className="mt-3 max-w-xs text-[15px] leading-[1.6] text-[var(--color-on-dark-soft)]">
              {SITE_TAGLINE}
            </p>
            <p className="mt-4 inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-accent-clay)]/25 bg-[var(--color-surface-dark-elevated)] px-3.5 py-1.5 font-[family-name:var(--font-display)] text-[13px] font-medium text-[var(--color-on-dark)]">
              {FOOTER_PAYMENT_NOTE}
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
                  className="flex flex-wrap items-center gap-x-2"
                >
                  <span className="min-w-[82px] text-[var(--color-on-dark-soft)]">
                    {contact.platform}:
                  </span>
                  {contact.href ? (
                    <a
                      href={contact.href}
                      target={contact.external ? "_blank" : undefined}
                      rel={contact.external ? "noopener noreferrer" : undefined}
                      className="inline-flex min-h-[44px] items-center font-medium text-[var(--color-on-dark)] underline decoration-[var(--color-accent-clay)]/40 underline-offset-4 transition-colors hover:text-[var(--color-accent-clay)] hover:decoration-[var(--color-accent-clay)]"
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <span className="inline-flex min-h-[44px] items-center font-medium text-[var(--color-on-dark)]">
                      {contact.value}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--color-accent-clay)]/15 pt-5 text-[13px] text-[var(--color-on-dark-soft)]">
          <p>{FOOTER_COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  );
}
