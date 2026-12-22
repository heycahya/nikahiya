import "server-only";
import { Resend } from "resend";
import { formatRupiah } from "@/lib/domain/pricing";

const ADMIN_NOTIFICATION_EMAIL = "nikahiya.id@gmail.com";

export interface EmailSendResult {
  readonly sent: boolean;
  readonly skipped?: boolean;
}

export interface NewOrderEmailInput {
  readonly kodeOrder: string;
  readonly nomorInvoice: string;
  readonly customerName: string;
  readonly customerEmail: string;
  readonly customerWhatsApp: string;
  readonly templateName: string;
  readonly namaMempelaiWanita: string;
  readonly namaMempelaiPria: string;
  readonly tanggalAcara: string;
  readonly totalBayar: number;
  readonly batasBayar: string;
  readonly trackingUrl: string;
}

export interface PaymentProofEmailInput {
  readonly kodeOrder: string;
  readonly templateName: string;
  readonly customerName: string;
  readonly totalBayar: number;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getResendConfig(): { apiKey: string; from: string } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (!apiKey || !from) {
    console.warn("Konfigurasi Resend belum lengkap; email dilewati");
    return null;
  }
  return { apiKey, from };
}

function getSiteBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  return raw ? raw.replace(/\/+$/, "") : "https://nikahiya.my.id";
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#F7F2EA;font-family:Arial,sans-serif;color:#2D2926;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2D7C9;border-radius:14px;overflow:hidden;">
    <tr>
      <td style="background:#A3381E;padding:18px 24px;color:#FFFFFF;font-size:18px;font-weight:700;">Nikahiya.id</td>
    </tr>
    <tr>
      <td style="padding:24px;font-size:14px;line-height:1.6;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background:#FAF7F2;border-top:1px solid #ECE4D9;font-size:12px;color:#524B45;">
        Email otomatis dari Nikahiya.id — Disambut Sebelum Datang.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendSingleEmail(
  resend: Resend,
  from: string,
  to: string,
  subject: string,
  html: string,
): Promise<boolean> {
  try {
    const result = await resend.emails.send({
      from,
      to,
      subject,
      html,
    });
    if (result.error) {
      console.error("Resend gagal mengirim email", {
        subject,
        message: result.error.message,
      });
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error saat mengirim email via Resend", {
      subject,
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

export async function sendNewOrderEmails(
  input: NewOrderEmailInput,
): Promise<{ adminSent: boolean; customerSent: boolean; skipped?: boolean }> {
  const config = getResendConfig();
  if (!config) {
    return { adminSent: false, customerSent: false, skipped: true };
  }

  const resend = new Resend(config.apiKey);
  const baseUrl = getSiteBaseUrl();
  const formattedTotal = escapeHtml(formatRupiah(input.totalBayar));
  const absoluteTrackingUrl = input.trackingUrl.startsWith("http")
    ? input.trackingUrl
    : `${baseUrl}${input.trackingUrl}`;
  const adminOrderUrl = `${baseUrl}/admin/order`;

  const adminHtml = wrapEmailLayout(
    `Order Baru ${input.kodeOrder}`,
    `<h2 style="margin:0 0 12px;font-size:18px;color:#181615;">Order Baru Masuk</h2>
    <p style="margin:0 0 12px;">Ada order baru di Nikahiya.id dengan rincian:</p>
    <ul style="margin:0 0 16px;padding-left:18px;">
      <li><strong>Kode Order:</strong> ${escapeHtml(input.kodeOrder)}</li>
      <li><strong>Invoice:</strong> ${escapeHtml(input.nomorInvoice)}</li>
      <li><strong>Pemesan:</strong> ${escapeHtml(input.customerName)} (${escapeHtml(input.customerWhatsApp)})</li>
      <li><strong>Email:</strong> ${escapeHtml(input.customerEmail)}</li>
      <li><strong>Tema:</strong> ${escapeHtml(input.templateName)}</li>
      <li><strong>Mempelai:</strong> ${escapeHtml(input.namaMempelaiWanita)} &amp; ${escapeHtml(input.namaMempelaiPria)}</li>
      <li><strong>Tanggal Acara:</strong> ${escapeHtml(input.tanggalAcara)}</li>
      <li><strong>Total Bayar:</strong> ${formattedTotal}</li>
    </ul>
    <p style="margin:0;"><a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#A3381E;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Buka Dashboard Order</a></p>`,
  );

  const customerHtml = wrapEmailLayout(
    `Konfirmasi Order ${input.kodeOrder}`,
    `<h2 style="margin:0 0 12px;font-size:18px;color:#181615;">Order Kamu Berhasil Dibuat</h2>
    <p style="margin:0 0 12px;">Halo ${escapeHtml(input.customerName)}, terima kasih sudah memesan undangan digital di Nikahiya.id.</p>
    <ul style="margin:0 0 16px;padding-left:18px;">
      <li><strong>Kode Order:</strong> ${escapeHtml(input.kodeOrder)}</li>
      <li><strong>Nomor Invoice:</strong> ${escapeHtml(input.nomorInvoice)}</li>
      <li><strong>Tema:</strong> ${escapeHtml(input.templateName)}</li>
      <li><strong>Tanggal Acara:</strong> ${escapeHtml(input.tanggalAcara)}</li>
      <li><strong>Total Bayar:</strong> ${formattedTotal} (Lunas QRIS)</li>
      <li><strong>Batas Bayar:</strong> ${escapeHtml(input.batasBayar)}</li>
    </ul>
    <p style="margin:0 0 16px;">Silakan selesaikan pembayaran QRIS dalam 1×24 jam agar order tidak dibatalkan otomatis, lalu unggah bukti bayarmu pada halaman berikut:</p>
    <p style="margin:0;"><a href="${escapeHtml(absoluteTrackingUrl)}" style="display:inline-block;background:#A3381E;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Lanjut Pembayaran</a></p>`,
  );

  const [adminSent, customerSent] = await Promise.all([
    sendSingleEmail(
      resend,
      config.from,
      ADMIN_NOTIFICATION_EMAIL,
      `[Nikahiya] Order Baru ${input.kodeOrder} — ${input.templateName}`,
      adminHtml,
    ),
    sendSingleEmail(
      resend,
      config.from,
      input.customerEmail,
      `Konfirmasi Order ${input.kodeOrder} — Nikahiya.id`,
      customerHtml,
    ),
  ]);

  return { adminSent, customerSent };
}

export async function sendPaymentProofUploadedEmail(
  input: PaymentProofEmailInput,
): Promise<EmailSendResult> {
  const config = getResendConfig();
  if (!config) {
    return { sent: false, skipped: true };
  }

  const resend = new Resend(config.apiKey);
  const baseUrl = getSiteBaseUrl();
  const adminPaymentsUrl = `${baseUrl}/admin/pembayaran`;

  const html = wrapEmailLayout(
    `Bukti Bayar Masuk ${input.kodeOrder}`,
    `<h2 style="margin:0 0 12px;font-size:18px;color:#181615;">Bukti Bayar Baru Masuk</h2>
    <p style="margin:0 0 12px;">Pelanggan baru saja mengunggah bukti pembayaran QRIS untuk order berikut:</p>
    <ul style="margin:0 0 16px;padding-left:18px;">
      <li><strong>Kode Order:</strong> ${escapeHtml(input.kodeOrder)}</li>
      <li><strong>Pemesan:</strong> ${escapeHtml(input.customerName)}</li>
      <li><strong>Tema:</strong> ${escapeHtml(input.templateName)}</li>
      <li><strong>Nominal:</strong> ${escapeHtml(formatRupiah(input.totalBayar))}</li>
    </ul>
    <p style="margin:0;"><a href="${escapeHtml(adminPaymentsUrl)}" style="display:inline-block;background:#A3381E;color:#FFFFFF;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Verifikasi Pembayaran</a></p>`,
  );

  const sent = await sendSingleEmail(
    resend,
    config.from,
    ADMIN_NOTIFICATION_EMAIL,
    `[Nikahiya] Bukti Bayar Masuk ${input.kodeOrder}`,
    html,
  );
  return { sent };
}
