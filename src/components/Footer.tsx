export function Footer() {
  return (
    <footer className="shrink-0 border-t border-[var(--line)] bg-[var(--band)] py-3">
      <div className="mx-auto flex w-full max-w-[1220px] flex-col gap-1.5 px-5 text-[13px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>Текст обрабатывается через сервер и не сохраняется в базе данных.</p>
        <p>OpenAI Responses API · структурированный JSON-ответ</p>
      </div>
    </footer>
  );
}
