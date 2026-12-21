import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl, SITE_ASSETS } from "../site";

describe("site config & migrated public assets", () => {
  it("builds default and themed WhatsApp consultation URLs matching copy.md", () => {
    const defaultUrl = buildWhatsAppUrl();
    expect(defaultUrl).toContain("https://wa.me/6287723143269?text=");
    expect(decodeURIComponent(defaultUrl.split("text=")[1] ?? "")).toBe(
      "Halo kak, aku mau konsultasi dulu soal undangan digital di Nikahiya.id.",
    );

    const themedUrl = buildWhatsAppUrl("Azure Modern");
    expect(decodeURIComponent(themedUrl.split("text=")[1] ?? "")).toBe(
      "Halo kak, aku mau konsultasi dulu soal tema Azure Modern di Nikahiya.id.",
    );
  });

  it("keeps all required public assets and unmodified QRIS image intact", () => {
    const root = process.cwd();
    const expectedFiles = [
      "public/favicon.ico",
      `public${SITE_ASSETS.logoHorizontalTerracotta}`,
      `public${SITE_ASSETS.logoHorizontalCream}`,
      `public${SITE_ASSETS.logoSymbolTerracotta}`,
      `public${SITE_ASSETS.heroMockupAzure}`,
      `public${SITE_ASSETS.heroMockupDualAzure}`,
      `public${SITE_ASSETS.minkaHero}`,
      `public${SITE_ASSETS.minkaCta}`,
      `public${SITE_ASSETS.coverAzureModern}`,
      `public${SITE_ASSETS.ogImage}`,
      `public${SITE_ASSETS.qrisImage}`,
      `public${SITE_ASSETS.manifest}`,
    ];

    for (const relPath of expectedFiles) {
      expect(existsSync(resolve(root, relPath)), `Missing ${relPath}`).toBe(
        true,
      );
    }

    const qrisStats = statSync(resolve(root, `public${SITE_ASSETS.qrisImage}`));
    expect(qrisStats.size).toBe(147401);

    const manifest = JSON.parse(
      readFileSync(resolve(root, `public${SITE_ASSETS.manifest}`), "utf8"),
    ) as { icons: Array<{ src: string }> };

    for (const icon of manifest.icons) {
      expect(existsSync(resolve(root, `public${icon.src}`))).toBe(true);
    }
  });
});
