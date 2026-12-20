"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface PaymentDeadlineCountdownProps {
  readonly deadlineIso: string;
  readonly onExpired?: () => void;
}

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function formatJakartaDeadline(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return `${new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)} WIB`;
}

export function PaymentDeadlineCountdown({
  deadlineIso,
  onExpired,
}: PaymentDeadlineCountdownProps) {
  const router = useRouter();
  const routerRef = useRef(router);
  const onExpiredRef = useRef(onExpired);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    routerRef.current = router;
    onExpiredRef.current = onExpired;
  }, [router, onExpired]);

  useEffect(() => {
    const target = new Date(deadlineIso).getTime();
    let expiredFired = false;

    const tick = () => {
      const diff = target - Date.now();
      setRemainingMs(diff);
      if (diff <= 0 && !expiredFired) {
        expiredFired = true;
        if (onExpiredRef.current) {
          onExpiredRef.current();
        } else {
          routerRef.current.refresh();
        }
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [deadlineIso]);

  const isExpired = remainingMs !== null && remainingMs <= 0;

  return (
    <div
      className={`rounded-[var(--radius-md)] border px-4 py-3 ${
        isExpired
          ? "border-[var(--color-error)] bg-[var(--color-error-surface)] text-[var(--color-error)]"
          : "border-[var(--color-hairline)] bg-[var(--color-warning-surface)] text-[var(--color-warning)]"
      }`}
    >
      <p className="text-[13px] font-medium leading-[1.45]">
        Selesaikan pembayaran dalam 1x24 jam sejak order dibuat. Lewat dari itu
        order otomatis batal.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
        <span className="tabular-nums font-[family-name:var(--font-mono)] text-[15px] font-semibold">
          {remainingMs === null ? "--:--:--" : formatRemaining(remainingMs)}
        </span>
        <span className="tabular-nums">
          Batas: {formatJakartaDeadline(deadlineIso)}
        </span>
      </div>
    </div>
  );
}
