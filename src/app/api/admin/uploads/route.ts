import { NextResponse } from "next/server";
import { ADMIN_UPLOAD_RULES } from "@/lib/domain/admin-validation";
import { requireAdminApi } from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  hasValidPaymentProofMagicBytes,
  sanitizeFileName,
} from "@/lib/supabase/storage";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function hasAvifMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const box = String.fromCharCode(
    bytes[4] ?? 0,
    bytes[5] ?? 0,
    bytes[6] ?? 0,
    bytes[7] ?? 0,
  );
  const brand = String.fromCharCode(
    bytes[8] ?? 0,
    bytes[9] ?? 0,
    bytes[10] ?? 0,
    bytes[11] ?? 0,
  );
  return box === "ftyp" && (brand === "avif" || brand === "avis" || brand === "mif1");
}

function isAllowedAdminFile(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/avif") {
    return hasAvifMagicBytes(bytes);
  }
  return hasValidPaymentProofMagicBytes(bytes, mimeType);
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Data upload tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const bucket = formData.get("bucket");
  const file = formData.get("file");

  if (bucket !== "template-covers" && bucket !== "site-assets") {
    return NextResponse.json(
      { ok: false, error: "Bucket upload tidak diizinkan" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Pilih file terlebih dahulu" },
      { status: 400, headers: NO_STORE },
    );
  }

  const rule = ADMIN_UPLOAD_RULES[bucket];
  if (file.size <= 0 || file.size > rule.maxBytes) {
    return NextResponse.json(
      { ok: false, error: "Ukuran file maksimal 2 MB" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!(rule.mimeTypes as readonly string[]).includes(file.type)) {
    return NextResponse.json(
      { ok: false, error: "Format file tidak didukung untuk bucket ini" },
      { status: 400, headers: NO_STORE },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isAllowedAdminFile(bytes, file.type)) {
    return NextResponse.json(
      { ok: false, error: "Isi file tidak cocok dengan format gambar" },
      { status: 400, headers: NO_STORE },
    );
  }

  const objectPath = `${bucket === "site-assets" ? "qris" : "covers"}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const adminClient = createAdminClient();
  const { error } = await adminClient.storage
    .from(bucket)
    .upload(objectPath, bytes, { contentType: file.type, upsert: false });

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Gagal mengunggah file" },
      { status: 500, headers: NO_STORE },
    );
  }

  const { data } = adminClient.storage.from(bucket).getPublicUrl(objectPath);
  return NextResponse.json(
    { ok: true, data: { objectPath, publicUrl: data.publicUrl } },
    { status: 201, headers: NO_STORE },
  );
}
