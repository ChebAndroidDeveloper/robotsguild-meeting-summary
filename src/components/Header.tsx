export function Header() {
  return (
    <header className="shrink-0 border-b border-[var(--line)] bg-[var(--paper)]">
      <div className="mx-auto flex h-14 w-full max-w-[1220px] items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ink)]"
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7H20"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M4 12H13"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M14.5 16.5L17 19L21 14"
                stroke="#39C172"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-[var(--ink)]">
            Итоги встречи
          </span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="#workspace"
            className="rg-btn-primary inline-flex items-center whitespace-nowrap px-4 py-2 text-[12px]"
          >
            Начать
          </a>
        </div>
      </div>
    </header>
  );
}
