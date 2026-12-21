import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../../../next.config";

const ROOT = process.cwd();

describe("security hardening SEC-02, SEC-03, SEC-05", () => {
  it("SEC-02: prevents create_order_atomic from overwriting existing customer nama/email", () => {
    const mig0006 = fs.readFileSync(
      path.join(ROOT, "supabase/migrations/0006_protect_customer_upsert.sql"),
      "utf8",
    );
    expect(mig0006).not.toMatch(/ON CONFLICT \(nomor_whatsapp_normalized\) DO UPDATE/i);
    expect(mig0006).toMatch(/ON CONFLICT \(nomor_whatsapp_normalized\) DO NOTHING/i);
    expect(mig0006).toContain("GRANT EXECUTE ON FUNCTION public.create_order_atomic");
    expect(mig0006).toContain("FOR UPDATE");
  });

  it("SEC-03: configures CSP, HSTS, and Permissions-Policy while keeping existing headers", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const rules = await nextConfig.headers?.();
    expect(rules?.length).toBeGreaterThan(0);
    const headerMap = new Map(
      (rules?.[0]?.headers ?? []).map((h) => [h.key, h.value]),
    );

    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(headerMap.get("Permissions-Policy")).toBe(
      "camera=(), microphone=(), geolocation=()",
    );

    const csp = headerMap.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("https://fonts.googleapis.com");
    expect(csp).toContain("https://fonts.gstatic.com");
    expect(csp).toContain("https://*.supabase.co");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("SEC-05: writes hybrid checkout columns atomically inside create_order_atomic", () => {
    const mig0007 = fs.readFileSync(
      path.join(ROOT, "supabase/migrations/0007_atomic_hybrid_checkout.sql"),
      "utf8",
    );
    expect(mig0007).toContain("DROP FUNCTION IF EXISTS public.create_order_atomic");
    expect(mig0007).not.toMatch(/ON CONFLICT \(nomor_whatsapp_normalized\) DO UPDATE/i);
    expect(mig0007).toMatch(/ON CONFLICT \(nomor_whatsapp_normalized\) DO NOTHING/i);
    for (const col of [
      "nama_panggilan_wanita",
      "nama_panggilan_pria",
      "jam_acara",
      "nama_lokasi",
      "kota_acara",
      "detail_mempelai_acara",
    ]) {
      expect(mig0007).toContain(col);
    }

    const ordersService = fs.readFileSync(
      path.join(ROOT, "src/lib/services/orders.ts"),
      "utf8",
    );
    expect(ordersService).toContain("p_nama_panggilan_wanita");
    expect(ordersService).toContain("p_detail_mempelai_acara");
    expect(ordersService).not.toContain("Detail hybrid checkout belum tersimpan");
  });
});
