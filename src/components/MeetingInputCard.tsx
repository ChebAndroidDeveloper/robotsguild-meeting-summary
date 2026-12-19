import type { KeyboardEvent, RefObject } from "react";
import { Loader2 } from "lucide-react";
import { InputToolbar } from "@/components/InputToolbar";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";

interface MeetingInputCardProps {
  value: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  validationError: string | null;
  statusNote: string | null;
  isLoading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectFile: (file: File) => void;
  onSelectSampleText: (text: string, label: string) => void;
}

export function MeetingInputCard({
  value,
  textareaRef,
  validationError,
  statusNote,
  isLoading,
  onChange,
  onSubmit,
  onSelectFile,
  onSelectSampleText,
}: MeetingInputCardProps) {
  const isOverLimit = value.length > MAX_TRANSCRIPT_LENGTH;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !isLoading) {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="rg-stage-mint flex min-h-[360px] flex-1 flex-col rounded-[18px] p-4 sm:p-5 lg:min-h-0">
        <div className="rg-float-card flex min-h-0 flex-1 flex-col rounded-[14px] p-4 sm:p-5">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
            <label
              htmlFor="meeting-transcript"
              className="text-[11px] font-bold uppercase leading-snug tracking-[0.04em] text-[var(--ink)]"
            >
              Скопируйте текст, выберите файл или нажмите «Пример текста»
            </label>
            {isOverLimit && (
              <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-[var(--danger-text)]">
                {value.length.toLocaleString("ru-RU")} /{" "}
                {MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")}
              </span>
            )}
          </div>

          <textarea
            ref={textareaRef}
            id="meeting-transcript"
            rows={7}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            aria-invalid={validationError !== null}
            aria-describedby={
              validationError
                ? "transcript-error"
                : statusNote
                  ? "transcript-hint"
                  : undefined
            }
            placeholder="Например: «Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму.»"
            className={`min-h-[160px] w-full flex-1 resize-none overflow-y-auto rounded-[10px] px-3.5 py-3 text-[14.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/80 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 lg:min-h-0 ${
              validationError
                ? "bg-[var(--danger-soft)] ring-2 ring-[var(--danger-text)]/35 focus:ring-[var(--danger-text)]/50"
                : "bg-[#f5f7f9] focus:bg-white focus:ring-[var(--accent)]/40"
            }`}
          />

          {validationError ? (
            <p
              id="transcript-error"
              role="alert"
              className="mt-2.5 text-[13px] font-medium text-[var(--danger-text)]"
            >
              {validationError}
            </p>
          ) : statusNote ? (
            <p
              id="transcript-hint"
              aria-live="polite"
              className="mt-2.5 text-[12.5px] font-medium text-[var(--accent)]"
            >
              {statusNote}
            </p>
          ) : null}

          <div className="shrink-0">
            <InputToolbar
              disabled={isLoading}
              onSelectFile={onSelectFile}
              onSelectSampleText={onSelectSampleText}
            />

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onSubmit}
              disabled={isLoading}
              className="rg-btn-primary inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap px-5 py-2.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Обрабатываем…
                </>
              ) : (
                "Создать протокол встречи"
              )}
            </button>

            <span className="hidden text-xs font-medium text-[var(--muted)] sm:inline">
              Ctrl + Enter
            </span>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
