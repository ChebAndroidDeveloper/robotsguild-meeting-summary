"use client";

import { useState } from "react";
import { Check, Clock, Copy, Download, ListChecks } from "lucide-react";
import { AssigneePicker } from "@/components/AssigneePicker";
import { ConfirmDownloadModal } from "@/components/ConfirmDownloadModal";
import { DeadlinePicker } from "@/components/DeadlinePicker";
import { hasConcreteDate } from "@/lib/date-format";
import {
  formatSummaryForCopy,
  formatSummaryForTxt,
} from "@/lib/format-result";
import type { MeetingSummary, MeetingTask } from "@/lib/types";

interface SummaryResultProps {
  result: MeetingSummary;
  overallDeadlineIso: string | null;
  onJumpToTimestamp: (timestamp: string) => void;
  onUpdateTask: (index: number, patch: Partial<MeetingTask>) => void;
  onUpdateOverallDeadline: (deadline: string | null, isoDate?: string | null) => void;
}

function countMissingFields(result: MeetingSummary): number {
  let missing = 0;

  if (result.overallDeadline !== null && !hasConcreteDate(result.overallDeadline)) {
    missing += 1;
  }

  for (const task of result.tasks) {
    if (task.assignee === null) {
      missing += 1;
    }
    if (task.deadline === null || !hasConcreteDate(task.deadline)) {
      missing += 1;
    }
  }

  return missing;
}

export function SummaryResult({
  result,
  overallDeadlineIso,
  onJumpToTimestamp,
  onUpdateTask,
  onUpdateOverallDeadline,
}: SummaryResultProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [showDownloadConfirm, setShowDownloadConfirm] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formatSummaryForCopy(result));
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
      setTimeout(() => setCopyState("idle"), 2500);
    }
  }

  function triggerDownload() {
    const content = formatSummaryForTxt(result);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "protokol-vstrechi.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const missingCount = countMissingFields(result);

  function handleDownloadClick() {
    if (missingCount > 0) {
      setShowDownloadConfirm(true);
      return;
    }
    triggerDownload();
  }

  return (
    <div className="flex h-full min-h-0 flex-col" aria-live="polite">
      <div className="rg-stage-blue flex min-h-[360px] flex-1 flex-col gap-3.5 overflow-hidden rounded-[18px] p-4 sm:p-5 lg:min-h-0">
        <section className="rg-float-card shrink-0 rounded-[14px] p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]">
              Резюме встречи
            </h3>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#f5f6fa] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
            >
              {copyState === "copied" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Скопировано
                </>
              ) : copyState === "error" ? (
                "Ошибка копирования"
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Скопировать
                </>
              )}
            </button>
          </div>

          <p className="max-h-[120px] overflow-y-auto pr-1 text-[14.5px] leading-relaxed text-[var(--ink)]">
            {result.summary}
          </p>
        </section>

        <section className="rg-float-card flex min-h-0 flex-1 flex-col rounded-[14px] p-4 sm:p-5">
          <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2">
            <h3 className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[var(--accent)]">
              Задачи
            </h3>

            {result.tasks.length > 0 && (
              <>
                <DeadlinePicker
                  value={result.overallDeadline}
                  onChange={onUpdateOverallDeadline}
                />
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--accent)]">
                  {result.tasks.length}
                </span>
              </>
            )}

            <button
              type="button"
              onClick={handleDownloadClick}
              className="ml-auto inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#f5f6fa] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
            >
              <Download className="h-3.5 w-3.5" />
              Скачать
            </button>
          </div>

          {result.tasks.length === 0 ? (
            <div className="flex items-start gap-3 rounded-[10px] bg-[#f5f6fa] p-4">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-white text-[var(--muted)]">
                <ListChecks className="h-4 w-4" />
              </span>
              <div className="space-y-0.5">
                <p className="text-[14px] font-semibold text-[var(--ink)]">
                  На встрече задачи не обсуждались.
                </p>
                <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
                  В тексте нет конкретных поручений — только обсуждение или общие
                  договорённости.
                </p>
              </div>
            </div>
          ) : (
            <ol className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {result.tasks.map((task, index) => (
                <li
                  key={`${index}-${task.title}`}
                  className="flex items-start gap-3 rounded-[10px] bg-[#f5f6fa] p-3.5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-white text-[11.5px] font-bold tabular-nums text-[var(--accent)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-[14px] font-medium leading-snug text-[var(--ink)]">
                      {task.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <AssigneePicker
                        value={task.assignee}
                        onChange={(assignee) =>
                          onUpdateTask(index, { assignee })
                        }
                      />

                      <DeadlinePicker
                        value={task.deadline}
                        maxIso={overallDeadlineIso}
                        onChange={(deadline) =>
                          onUpdateTask(index, { deadline })
                        }
                      />

                      {task.sourceTime !== null && (
                        <button
                          type="button"
                          onClick={() => onJumpToTimestamp(task.sourceTime!)}
                          title="Показать эту реплику в тексте встречи"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[12px] font-semibold tabular-nums text-[var(--ink)] ring-1 ring-[var(--line)] transition hover:bg-[var(--ink)] hover:text-white"
                        >
                          <Clock className="h-3 w-3" />
                          {task.sourceTime}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {showDownloadConfirm && (
        <ConfirmDownloadModal
          missingCount={missingCount}
          onCancel={() => setShowDownloadConfirm(false)}
          onConfirm={() => {
            setShowDownloadConfirm(false);
            triggerDownload();
          }}
        />
      )}
    </div>
  );
}
