"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FileText, FileUp, Mic } from "lucide-react";
import {
  ASSIGNMENT_EXAMPLE_TEXT,
  DEFAULT_MEETING_TEXT,
  NO_TASKS_MEETING_TEXT,
} from "@/lib/samples";

interface InputToolbarProps {
  disabled: boolean;
  onSelectFile: (file: File) => void;
  onSelectSampleText: (text: string, label: string) => void;
}

export function InputToolbar({
  disabled,
  onSelectFile,
  onSelectSampleText,
}: InputToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sampleMenuRef = useRef<HTMLDivElement | null>(null);
  const [showAudioHint, setShowAudioHint] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [sampleHintDismissed, setSampleHintDismissed] = useState(false);

  useEffect(() => {
    if (!showSamples) {
      return;
    }

    function handleOutsideClick(event: MouseEvent) {
      if (
        sampleMenuRef.current &&
        !sampleMenuRef.current.contains(event.target as Node)
      ) {
        setShowSamples(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowSamples(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showSamples]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Сбрасываем value, чтобы можно было повторно выбрать тот же файл.
    event.target.value = "";
    if (file) {
      onSelectFile(file);
    }
  }

  function handlePickSample(text: string, label: string) {
    onSelectSampleText(text, label);
    setShowSamples(false);
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.vtt,.srt,.md,text/plain"
        onChange={handleFileChange}
        className="hidden"
        tabIndex={-1}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={() => fileInputRef.current?.click()}
        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] border border-[var(--line)] bg-[#f5f7f9] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55"
      >
        <FileUp className="h-3.5 w-3.5 shrink-0" />
        Выбрать текстовый файл
      </button>

      <div
        className="relative"
        onMouseEnter={() => setShowAudioHint(true)}
        onMouseLeave={() => setShowAudioHint(false)}
      >
        <button
          type="button"
          aria-disabled="true"
          aria-describedby="audio-feature-tooltip"
          onFocus={() => setShowAudioHint(true)}
          onBlur={() => setShowAudioHint(false)}
          onClick={() => setShowAudioHint((prev) => !prev)}
          className="inline-flex cursor-not-allowed items-center gap-1.5 whitespace-nowrap rounded-[7px] border border-dashed border-[var(--line)] bg-[#f5f6fa] px-3 py-1.5 text-[12px] font-semibold text-[var(--muted)]/85 transition hover:border-[var(--muted)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <Mic className="h-3.5 w-3.5 shrink-0" />
          Выбрать аудио
        </button>

        {showAudioHint && (
          <div
            id="audio-feature-tooltip"
            role="tooltip"
            className="rg-float-pill absolute bottom-full left-0 z-30 mb-2.5 w-[280px] rounded-[12px] bg-[var(--ink)] p-3.5 text-left text-white sm:w-[300px]"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#39c172]">
              Предлагаемая доработка
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/90">
              Расшифровку аудиозаписей предлагается подключить через локальную
              модель GigaAM-v3 на отдельном сервере. На тесте с ноутбучной
              видеокартой RTX 3050 (4 ГБ видеопамяти) обработка шла почти в 30×
              быстрее записи: двухчасовое видео можно расшифровать примерно за
              4 минуты.
            </p>
          </div>
        )}
      </div>

      <div ref={sampleMenuRef} className="relative">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={showSamples}
          onClick={() => {
            setSampleHintDismissed(true);
            setShowSamples((prev) => !prev);
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[7px] border border-[var(--deadline-text)]/35 bg-[var(--deadline-bg)] px-3 py-1.5 text-[12px] font-semibold text-[var(--deadline-text)] transition hover:border-[var(--deadline-text)]/70 hover:bg-[#fae5c8] disabled:cursor-not-allowed disabled:opacity-55 ${
            !sampleHintDismissed && !disabled ? "rg-sample-pulse" : ""
          }`}
        >
          <FileText className="h-3.5 w-3.5 shrink-0" />
          Пример текста
        </button>

        {showSamples && (
          <div
            role="menu"
            aria-label="Выбор примера текста"
            className="rg-float-pill absolute bottom-full left-0 z-30 mb-2.5 w-[240px] rounded-[12px] border border-[var(--line)] bg-white p-1.5 sm:left-auto sm:right-0"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() =>
                handlePickSample(DEFAULT_MEETING_TEXT, "Текст с задачами")
              }
              className="flex w-full cursor-pointer flex-col items-start rounded-[8px] px-3 py-2 text-left transition hover:bg-[var(--deadline-bg)]"
            >
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                Текст с задачами
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Планёрка с таймингами и поручениями
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() =>
                handlePickSample(NO_TASKS_MEETING_TEXT, "Текст без задач")
              }
              className="flex w-full cursor-pointer flex-col items-start rounded-[8px] px-3 py-2 text-left transition hover:bg-[var(--deadline-bg)]"
            >
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                Текст без задач
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Короткий митап для знакомства
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() =>
                handlePickSample(ASSIGNMENT_EXAMPLE_TEXT, "Пример из задания")
              }
              className="flex w-full cursor-pointer flex-col items-start rounded-[8px] px-3 py-2 text-left transition hover:bg-[var(--deadline-bg)]"
            >
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                Пример из задания
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Релиз в пятницу, Аня и Борис
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
