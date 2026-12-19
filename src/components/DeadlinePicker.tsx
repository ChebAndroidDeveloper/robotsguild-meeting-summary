"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, X } from "lucide-react";
import {
  formatDeadlineFromIso,
  getUpcomingWeekdayOptions,
  hasConcreteDate,
} from "@/lib/date-format";

interface DeadlinePickerProps {
  value: string | null;
  maxIso?: string | null;
  onChange: (deadline: string | null, isoDate?: string | null) => void;
}

export function DeadlinePicker({
  value,
  maxIso = null,
  onChange,
}: DeadlinePickerProps) {
  const [open, setOpen] = useState(false);
  const [pickedIso, setPickedIso] = useState("");
  const [rangeError, setRangeError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function handleDateChange(iso: string) {
    if (maxIso && iso > maxIso) {
      const limitLabel = formatDeadlineFromIso(maxIso) ?? maxIso;
      setRangeError(`Не позже общего срока (${limitLabel}).`);
      return;
    }

    setRangeError(null);
    setPickedIso(iso);
    const formatted = formatDeadlineFromIso(iso);
    if (formatted) {
      onChange(formatted, iso);
      setOpen(false);
    }
  }

  function handleClear() {
    setRangeError(null);
    setPickedIso("");
    onChange(null, null);
    setOpen(false);
  }

  const needsExactDate = value !== null && !hasConcreteDate(value);
  const quickOptions = needsExactDate
    ? getUpcomingWeekdayOptions(value).filter((opt) => !maxIso || opt.iso <= maxIso)
    : [];

  return (
    <div ref={rootRef} className="relative">
      {value !== null ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title={
            needsExactDate
              ? "Дата не уточнена — нажмите, чтобы выбрать в календаре"
              : "Нажмите, чтобы изменить срок"
          }
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--deadline-bg)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--deadline-text)] transition hover:ring-1 hover:ring-[var(--deadline-text)]/35"
        >
          <Calendar className="h-3 w-3 shrink-0" />
          <span>{value}</span>
          {needsExactDate && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--danger-soft)] px-1.5 py-px text-[10.5px] font-bold leading-tight text-[var(--danger-text)] ring-1 ring-[var(--danger-text)]/30">
              Дата?
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title="Срок не назван — нажмите, чтобы выбрать дату"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--danger-text)] ring-1 ring-[var(--danger-text)]/30 transition hover:bg-[#fbdcdc]"
        >
          <Calendar className="h-3 w-3 shrink-0" />
          <span>Срок</span>
          <span className="text-[13.5px] font-extrabold leading-none">?</span>
        </button>
      )}

      {open && (
        <div
          aria-label="Выбор срока"
          className="rg-float-pill absolute left-0 top-full z-40 mt-1.5 w-[236px] rounded-[12px] border border-[var(--line)] bg-white p-3"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--muted)]">
              Выбрать дату
            </span>
            {value !== null && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[var(--danger-text)] hover:underline"
              >
                <X className="h-3 w-3" />
                Сбросить
              </button>
            )}
          </div>

          {quickOptions.length > 0 && (
            <div className="mb-2.5 space-y-1">
              {quickOptions.map((option) => (
                <button
                  key={option.iso}
                  type="button"
                  onClick={() => handleDateChange(option.iso)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#f5f6fa] px-2.5 py-1.5 text-[12px] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                >
                  <span className="font-semibold text-[var(--ink)]">
                    {option.label}
                  </span>
                  <span className="tabular-nums text-[var(--muted)]">
                    {option.formatted}
                  </span>
                </button>
              ))}
            </div>
          )}

          <input
            type="date"
            value={pickedIso}
            max={maxIso ?? undefined}
            onChange={(event) => handleDateChange(event.target.value)}
            className="w-full rounded-[8px] border border-[var(--line)] bg-[#f5f7f9] px-2.5 py-1.5 text-[13px] text-[var(--ink)] focus:border-[var(--accent)] focus:bg-white focus:outline-none"
          />

          {rangeError ? (
            <p className="mt-2 text-[11px] font-medium leading-snug text-[var(--danger-text)]">
              {rangeError}
            </p>
          ) : (
            <p className="mt-2 text-[11px] leading-snug text-[var(--muted)]">
              {maxIso
                ? `Не позже общего срока (${formatDeadlineFromIso(maxIso) ?? maxIso}).`
                : "День недели подставится автоматически после выбора даты."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
