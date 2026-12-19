"use client";

import { useEffect, useRef, useState } from "react";
import { User, X } from "lucide-react";
import { TEAM_MEMBERS } from "@/lib/team";

interface AssigneePickerProps {
  value: string | null;
  onChange: (assignee: string | null) => void;
}

export function AssigneePicker({ value, onChange }: AssigneePickerProps) {
  const [open, setOpen] = useState(false);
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

  function handleSelect(name: string | null) {
    onChange(name);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      {value !== null ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title="Нажмите, чтобы изменить исполнителя"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--accent)] transition hover:ring-1 hover:ring-[var(--accent)]/40"
        >
          <User className="h-3 w-3 shrink-0" />
          {value}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title="Исполнитель не назван — нажмите, чтобы выбрать"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--danger-text)] ring-1 ring-[var(--danger-text)]/30 transition hover:bg-[#fbdcdc]"
        >
          <User className="h-3 w-3 shrink-0" />
          <span>Исполнитель</span>
          <span className="text-[13.5px] font-extrabold leading-none">?</span>
        </button>
      )}

      {open && (
        <div
          role="listbox"
          aria-label="Выбор исполнителя"
          className="rg-float-pill absolute left-0 top-full z-40 mt-1.5 w-[236px] overflow-hidden rounded-[12px] border border-[var(--line)] bg-white py-1.5"
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] px-3 pb-1.5 pt-0.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--muted)]">
              Назначить
            </span>
            {value !== null && (
              <button
                type="button"
                onClick={() => handleSelect(null)}
                className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[var(--danger-text)] hover:underline"
              >
                <X className="h-3 w-3" />
                Снять
              </button>
            )}
          </div>

          <div className="max-h-[220px] overflow-y-auto py-1">
            {TEAM_MEMBERS.map((member) => {
              const isSelected = value === member.name;
              return (
                <button
                  key={member.name}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(member.name)}
                  className={`flex w-full cursor-pointer flex-col items-start px-3 py-1.5 text-left transition ${
                    isSelected
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "hover:bg-[#f5f6fa]"
                  }`}
                >
                  <span className="text-[12.5px] font-semibold leading-tight text-[var(--ink)]">
                    {member.name}
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    {member.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
