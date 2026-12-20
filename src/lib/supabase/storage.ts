import type { SupabaseClient } from "@supabase/supabase-js";
import { isValidOrderCode } from "@/lib/domain/order";

export const STORAGE_BUCKETS = {
  templateCovers: "template-covers",
  siteAssets: "site-assets",
  paymentProofs: "payment-proofs",
} as const;

export const PAYMENT_PROOF_MAX_BYTES = 5 * 1024 * 1024;
export const PAYMENT_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const PAYMENT_PROOF_SIGNED_URL_TTL_SECONDS = 60 * 10;

const FILE_NAME_MAX_LENGTH = 80;
const DEFAULT_PROOF_FILE_NAME = "bukti-bayar";

export interface PaymentProofFileMeta {
  readonly size: number;
  readonly type: string;
  readonly name: string;
}

export type FileValidationResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly error: string };

export function validatePaymentProofFile(
  file: PaymentProofFileMeta,
): FileValidationResult {
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, error: "File bukti bayar kosong" };
  }
  if (file.size > PAYMENT_PROOF_MAX_BYTES) {
    return { valid: false, error: "Ukuran bukti bayar maksimal 5 MB" };
  }
  if (!(PAYMENT_PROOF_MIME_TYPES as readonly string[]).includes(file.type)) {
    return {
      valid: false,
      error: "Format bukti bayar harus JPG, PNG, WEBP, atau PDF",
    };
  }
  return { valid: true };
}

export function hasValidPaymentProofMagicBytes(
  bytes: Uint8Array,
  mimeType: string,
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mimeType === "application/pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }
  return false;
}

export function sanitizeFileName(fileName: string): string {
  const baseName = fileName.split(/[\\/]/).pop() ?? "";
  const sanitized = baseName
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/-{2,}/g, "-")
    .replace(/-\./g, ".")
    .replace(/\.-/g, ".")
    .replace(/^[.-]+/, "")
    .replace(/[.-]+$/, "")
    .slice(-FILE_NAME_MAX_LENGTH);
  return sanitized.length > 0 ? sanitized : DEFAULT_PROOF_FILE_NAME;
}

export function buildPaymentProofObjectPath(
  kodeOrder: string,
  fileName: string,
  now: Date = new Date(),
): string {
  if (!isValidOrderCode(kodeOrder)) {
    throw new Error("Format kode order tidak valid");
  }
  return `${kodeOrder}/${now.getTime()}-${sanitizeFileName(fileName)}`;
}

export async function createPaymentProofSignedUrl(
  client: SupabaseClient,
  objectPath: string,
  expiresInSeconds: number = PAYMENT_PROOF_SIGNED_URL_TTL_SECONDS,
): Promise<string | null> {
  const { data, error } = await client.storage
    .from(STORAGE_BUCKETS.paymentProofs)
    .createSignedUrl(objectPath, expiresInSeconds);
  if (error || !data) {
    console.error("Gagal membuat signed URL bukti bayar", {
      objectPath,
      message: error?.message,
    });
    return null;
  }
  return data.signedUrl;
}
