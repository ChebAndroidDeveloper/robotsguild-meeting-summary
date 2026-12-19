export function ResultPlaceholder() {
  return (
    <section
      aria-label="Место для готового протокола"
      className="flex h-full min-h-0 flex-col"
    >
      <div className="rg-stage-blue flex min-h-[360px] flex-1 items-center justify-center rounded-[18px] p-4 sm:p-5 lg:min-h-0">
        <div className="rg-float-card max-w-[300px] rounded-[14px] px-6 py-5 text-center">
          <p className="text-[14px] font-medium text-[var(--muted)]">
            Здесь появится готовый протокол встречи.
          </p>
        </div>
      </div>
    </section>
  );
}
