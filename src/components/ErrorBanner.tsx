import { AlertCircle, RotateCcw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
  disabled: boolean;
}

export function ErrorBanner({ message, onRetry, disabled }: ErrorBannerProps) {
  return (
    <section className="flex h-full min-h-0 flex-col" role="alert">
      <div className="rg-stage-peach flex min-h-[360px] flex-1 flex-col justify-center rounded-[18px] p-4 sm:p-5 lg:min-h-0">
        <div className="rg-float-card rounded-[14px] p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--danger-soft)] text-[var(--danger-text)]">
            <AlertCircle className="h-5 w-5" />
          </div>

          <h3 className="font-display text-[17px] font-extrabold uppercase tracking-[-0.01em] text-[var(--ink)]">
            Не удалось обработать встречу
          </h3>

          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink)]/85">
            {message}
          </p>

          <p className="mt-2 text-[13px] text-[var(--muted)]">
            Введённый текст сохранён в поле ввода — можно сразу повторить запрос.
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={disabled}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[6px] bg-[var(--ink)] px-4 py-2.5 text-[12.5px] font-bold uppercase tracking-[0.03em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Повторить запрос
          </button>
        </div>
      </div>
    </section>
  );
}
