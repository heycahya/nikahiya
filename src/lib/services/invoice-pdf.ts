import "server-only";
import { formatInvoiceDate } from "@/lib/domain/invoice";
import { formatRupiah } from "@/lib/domain/pricing";
import { PAYMENT_STATUS_LABELS, type PaymentStatus } from "@/types/domain";

export interface InvoicePdfInput {
  readonly nomorInvoice: string;
  readonly kodeOrder: string;
  readonly dibuatPada: string;
  readonly namaPelanggan: string;
  readonly namaMempelaiWanita: string;
  readonly namaMempelaiPria: string;
  readonly tanggalAcara: string;
  readonly linkAktifSampai: string;
  readonly tema: string;
  readonly harga: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly statusBayar: PaymentStatus;
}

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN_X = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

function toPdfAscii(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00D7/g, "x")
    .replace(/\u00B7/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfText(input: string): string {
  return toPdfAscii(input)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): readonly string[] {
  const clean = toPdfAscii(text);
  if (clean.length <= maxChars) {
    return [clean];
  }
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      if (word.length > maxChars) {
        lines.push(word.slice(0, maxChars));
        current = word.slice(maxChars);
      } else {
        current = word;
      }
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

function estimateWidth(text: string, fontSize: number): number {
  return toPdfAscii(text).length * fontSize * 0.52;
}

function drawText(
  ops: string[],
  text: string,
  x: number,
  y: number,
  options: { font: "F1" | "F2"; size: number; color: string },
): void {
  ops.push(
    `${options.color} rg BT /${options.font} ${options.size} Tf 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET`,
  );
}

function drawRightText(
  ops: string[],
  text: string,
  rightX: number,
  y: number,
  options: { font: "F1" | "F2"; size: number; color: string },
): void {
  const x = rightX - estimateWidth(text, options.size);
  drawText(ops, text, x, y, options);
}

function drawRect(
  ops: string[],
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
): void {
  ops.push(`${fill} rg ${x} ${y} ${w} ${h} re f`);
  if (stroke) {
    ops.push(`${stroke} RG 0.8 w ${x} ${y} ${w} ${h} re S`);
  }
}

function drawLine(
  ops: string[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 0.8,
): void {
  ops.push(`${color} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
}

function formatDateOnly(isoDate: string): string {
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function buildContentStream(input: InvoicePdfInput): string {
  const ops: string[] = [];
  const terracotta = "0.639 0.220 0.118";
  const ink = "0.169 0.078 0.055";
  const body = "0.263 0.157 0.125";
  const muted = "0.369 0.275 0.247";
  const hairline = "0.867 0.816 0.722";
  const creamSoft = "0.980 0.961 0.918";
  const creamCard = "0.937 0.890 0.792";
  const white = "1 1 1";
  const rightX = PAGE_WIDTH - MARGIN_X;

  drawRect(ops, 0, PAGE_HEIGHT - 120, PAGE_WIDTH, 120, terracotta);
  drawText(ops, "Nikahiya.id", MARGIN_X, PAGE_HEIGHT - 56, {
    font: "F2",
    size: 26,
    color: white,
  });
  drawText(ops, "Disambut Sebelum Datang.", MARGIN_X, PAGE_HEIGHT - 78, {
    font: "F1",
    size: 11,
    color: "0.965 0.929 0.851",
  });
  drawRightText(ops, "INVOICE", rightX, PAGE_HEIGHT - 56, {
    font: "F2",
    size: 20,
    color: white,
  });
  drawRightText(ops, input.nomorInvoice, rightX, PAGE_HEIGHT - 78, {
    font: "F1",
    size: 11,
    color: "0.965 0.929 0.851",
  });

  let y = PAGE_HEIGHT - 160;
  drawRect(ops, MARGIN_X, y - 92, CONTENT_WIDTH, 108, creamSoft, hairline);

  const metaRows: ReadonlyArray<readonly [string, string]> = [
    ["Nomor Invoice", input.nomorInvoice],
    ["Kode Order", input.kodeOrder],
    ["Tanggal", formatInvoiceDate(input.dibuatPada)],
    ["Status Bayar", PAYMENT_STATUS_LABELS[input.statusBayar]],
  ];

  let metaY = y - 10;
  for (const [label, value] of metaRows) {
    drawText(ops, label, MARGIN_X + 16, metaY, {
      font: "F1",
      size: 10,
      color: muted,
    });
    drawText(ops, value, MARGIN_X + 140, metaY, {
      font: "F2",
      size: 10,
      color: ink,
    });
    metaY -= 21;
  }

  y -= 130;
  drawText(ops, "DATA PELANGGAN & ORDER", MARGIN_X, y, {
    font: "F2",
    size: 9,
    color: terracotta,
  });
  y -= 10;
  drawLine(ops, MARGIN_X, y, rightX, y, hairline);
  y -= 22;

  const customerRows: ReadonlyArray<readonly [string, string]> = [
    ["Nama Pelanggan", input.namaPelanggan],
    [
      "Mempelai",
      `${input.namaMempelaiWanita} & ${input.namaMempelaiPria}`,
    ],
    ["Tanggal Acara", formatDateOnly(input.tanggalAcara)],
    ["Link Aktif Sampai", formatDateOnly(input.linkAktifSampai)],
    ["Tema", input.tema],
  ];

  for (const [label, value] of customerRows) {
    drawText(ops, label, MARGIN_X, y, {
      font: "F1",
      size: 10,
      color: muted,
    });
    const wrapped = wrapText(value, 54);
    for (const line of wrapped) {
      drawText(ops, line, MARGIN_X + 140, y, {
        font: "F2",
        size: 10,
        color: ink,
      });
      y -= 15;
    }
    y -= 6;
  }

  y -= 14;
  drawText(ops, "RINCIAN PEMBAYARAN", MARGIN_X, y, {
    font: "F2",
    size: 9,
    color: terracotta,
  });
  y -= 10;
  drawRect(ops, MARGIN_X, y - 24, CONTENT_WIDTH, 24, creamCard, hairline);
  drawText(ops, "Deskripsi", MARGIN_X + 14, y - 15, {
    font: "F2",
    size: 10,
    color: ink,
  });
  drawRightText(ops, "Nominal", rightX - 14, y - 15, {
    font: "F2",
    size: 10,
    color: ink,
  });

  y -= 44;
  drawText(ops, `Undangan Digital - ${input.tema}`, MARGIN_X + 14, y, {
    font: "F1",
    size: 10,
    color: body,
  });
  drawRightText(ops, formatRupiah(input.harga), rightX - 14, y, {
    font: "F1",
    size: 10,
    color: ink,
  });
  y -= 10;
  drawLine(ops, MARGIN_X, y, rightX, y, hairline);

  y -= 20;
  drawText(ops, "Potongan Promo", MARGIN_X + 14, y, {
    font: "F1",
    size: 10,
    color: body,
  });
  const discountLabel =
    input.potonganPromo > 0
      ? `-${formatRupiah(input.potonganPromo)}`
      : formatRupiah(0);
  drawRightText(ops, discountLabel, rightX - 14, y, {
    font: "F1",
    size: 10,
    color: ink,
  });
  y -= 12;
  drawLine(ops, MARGIN_X, y, rightX, y, hairline);

  y -= 34;
  drawRect(ops, MARGIN_X, y, CONTENT_WIDTH, 32, creamCard, terracotta);
  drawText(ops, "Total Bayar", MARGIN_X + 14, y + 11, {
    font: "F2",
    size: 12,
    color: ink,
  });
  drawRightText(ops, formatRupiah(input.totalBayar), rightX - 14, y + 11, {
    font: "F2",
    size: 12,
    color: terracotta,
  });

  y -= 42;
  drawText(ops, "Metode Pembayaran: QRIS (Lunas 100% di awal)", MARGIN_X, y, {
    font: "F2",
    size: 10,
    color: ink,
  });
  y -= 18;
  const noteLines = [
    "Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap diterima.",
    "Estimasi selesai 2x24 jam setelah data lengkap. Revisi maksimal 2x.",
    "Link undangan aktif 1 tahun sejak tanggal acara.",
    "Pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai tidak bisa direfund.",
    "Jika Nikahiya yang membatalkan order, pembayaran dikembalikan penuh.",
  ];
  for (const note of noteLines) {
    drawText(ops, note, MARGIN_X, y, {
      font: "F1",
      size: 9,
      color: muted,
    });
    y -= 14;
  }

  drawLine(ops, MARGIN_X, 74, rightX, 74, hairline);
  drawText(
    ops,
    "Nikahiya.id  |  WhatsApp: 0877-2314-3269  |  Email: nikahiya.id@gmail.com",
    MARGIN_X,
    56,
    { font: "F1", size: 8.5, color: muted },
  );
  drawRightText(ops, "Pembayaran via QRIS", rightX, 56, {
    font: "F1",
    size: 8.5,
    color: muted,
  });

  return ops.join("\n");
}

export function generateInvoicePdfBuffer(input: InvoicePdfInput): Buffer {
  const streamContent = buildContentStream(input);
  const streamLength = Buffer.byteLength(streamContent, "latin1");

  const objects: readonly string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const header = "%PDF-1.4\n";
  const parts: string[] = [header];
  const offsets: number[] = [0];
  let byteOffset = Buffer.byteLength(header, "latin1");

  for (const obj of objects) {
    offsets.push(byteOffset);
    parts.push(obj);
    byteOffset += Buffer.byteLength(obj, "latin1");
  }

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    const offset = String(offsets[i] ?? 0).padStart(10, "0");
    xref += `${offset} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(xref, trailer);

  return Buffer.from(parts.join(""), "latin1");
}
