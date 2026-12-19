"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

interface ConfirmDownloadModalProps {
  missingCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDownloadModal({
  missingCount,
  onConfirm,
  onCancel,
}: ConfirmDownloadModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/45 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="rg-float-pill w-full max-w-[400px] rounded-[16px] bg-white p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--danger-soft)] text-[var(--danger-text)]">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <h2
          id="download-confirm-title"
          className="font-display text-[17px] font-extrabold uppercase tracking-[-0.01em] text-[var(--ink)]"
        >
          Не все исполнители и даты известны
        </h2>

        <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">
          Незаполненных полей: <strong className="text-[var(--ink)]">{missingCount}</strong>.
          Всё равно скачать текстовый файл или вернуться и уточнить?
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-[6px] bg-[#f5f6fa] px-4 py-2 text-[13px] font-semibold text-[var(--ink)] transition hover:bg-[#e8ebf2]"
          >
            Отменить
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rg-btn-primary cursor-pointer px-4 py-2 text-[12.5px]"
          >
            Продолжить
          </button>
        </div>
      </div>
    </div>
  );
}
