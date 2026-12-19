import { Loader2 } from "lucide-react";

export function LoadingSkeleton() {
  return (
    <section className="flex h-full min-h-0 flex-col" aria-live="polite" aria-busy="true">
      <div className="rg-stage-blue flex min-h-[360px] flex-1 flex-col justify-center gap-4 overflow-hidden rounded-[18px] p-4 sm:p-5 lg:min-h-0">
        <div className="rg-float-pill inline-flex w-fit items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-semibold text-white">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#39c172]" />
          Анализируем текст встречи…
        </div>

        <div className="rg-float-card rounded-[14px] p-5">
          <div className="skeleton-bar mb-3.5 h-3 w-28 rounded-full" />
          <div className="space-y-2.5">
            <div className="skeleton-bar h-3.5 w-full rounded-md" />
            <div className="skeleton-bar h-3.5 w-11/12 rounded-md" />
            <div className="skeleton-bar h-3.5 w-2/3 rounded-md" />
          </div>
        </div>

        <div className="rg-float-card rounded-[14px] p-5">
          <div className="skeleton-bar mb-3.5 h-3 w-20 rounded-full" />
          <div className="space-y-2.5">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-[10px] bg-[#f5f6fa] p-3"
              >
                <div className="skeleton-bar h-6 w-6 shrink-0 rounded-[6px]" />
                <div className="w-full space-y-2">
                  <div className="skeleton-bar h-3.5 w-3/4 rounded-md" />
                  <div className="skeleton-bar h-4 w-20 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
