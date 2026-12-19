"use client";

import { useRef, useState } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { MeetingInputCard } from "@/components/MeetingInputCard";
import { ResultPlaceholder } from "@/components/ResultPlaceholder";
import { SummaryResult } from "@/components/SummaryResult";
import { requestMeetingSummary } from "@/lib/api-client";
import { readSafeTextFile } from "@/lib/text-safety";
import type { MeetingSummary, MeetingTask } from "@/lib/types";
import { validateTranscriptInput } from "@/lib/validation";

type RequestStatus = "idle" | "loading" | "success" | "error";

export function MeetingWorkspace() {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [transcript, setTranscript] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [status, setStatus] = useState<RequestStatus>("idle");
  const [result, setResult] = useState<MeetingSummary | null>(null);
  const [overallDeadlineIso, setOverallDeadlineIso] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  function handleTranscriptChange(nextValue: string) {
    setTranscript(nextValue);
    if (validationError !== null) {
      setValidationError(null);
    }
    if (statusNote !== null) {
      setStatusNote(null);
    }
  }

  function applySafeText(nextValue: string, note: string) {
    setTranscript(nextValue);
    setValidationError(null);
    setRequestError(null);
    setStatusNote(note);
    setStatus("idle");
    setResult(null);
    setOverallDeadlineIso(null);
  }

  async function handleSelectFile(file: File) {
    try {
      const checked = await readSafeTextFile(file);
      if (!checked.ok) {
        setStatusNote(null);
        setValidationError(checked.message);
        return;
      }

      applySafeText(checked.value, `Загружен файл «${file.name}».`);
    } catch {
      setStatusNote(null);
      setValidationError("Не удалось прочитать выбранный файл.");
    }
  }

  function handleJumpToTimestamp(timestamp: string) {
    const field = textareaRef.current;
    if (!field) {
      return;
    }

    const index = transcript.indexOf(timestamp);
    if (index === -1) {
      return;
    }

    const lineStart = Math.max(0, transcript.lastIndexOf("\n", index) + 1);
    const nextBreak = transcript.indexOf("\n", index);
    const lineEnd = nextBreak === -1 ? transcript.length : nextBreak;

    field.focus();
    field.setSelectionRange(lineStart, lineEnd);
  }

  function handleUpdateTask(index: number, patch: Partial<MeetingTask>) {
    setResult((prev) => {
      if (!prev) {
        return prev;
      }

      const nextTasks = prev.tasks.map((task, taskIndex) =>
        taskIndex === index ? { ...task, ...patch } : task,
      );
      return { ...prev, tasks: nextTasks };
    });
  }

  function handleUpdateOverallDeadline(
    overallDeadline: string | null,
    isoDate?: string | null,
  ) {
    setResult((prev) => (prev ? { ...prev, overallDeadline } : prev));
    setOverallDeadlineIso(isoDate ?? null);
  }

  async function handleSubmit() {
    const validation = validateTranscriptInput(transcript);
    if (!validation.ok) {
      setStatusNote(null);
      setValidationError(validation.message);
      return;
    }

    setValidationError(null);
    setStatusNote(null);
    setRequestError(null);
    setOverallDeadlineIso(null);
    setStatus("loading");

    try {
      const data = await requestMeetingSummary(validation.value);
      setResult(data);
      setStatus("success");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Не удалось обработать встречу. Попробуйте ещё раз.";
      setRequestError(message);
      setStatus("error");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] lg:h-screen lg:overflow-hidden">
      <Header />

      <main className="flex min-h-0 flex-1 flex-col">
        <section className="mx-auto flex min-h-0 w-full max-w-[1220px] flex-1 flex-col px-5 pt-5 pb-5 sm:pt-6 sm:pb-6">
          <div className="mb-5 shrink-0 max-w-none">
            <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--accent)]">
              Понятный протокол по итогам прошедшего митапа с командой
            </p>
            <h1 className="font-display text-[26px] font-extrabold uppercase leading-[1.08] tracking-[-0.015em] text-[var(--ink)] sm:text-[34px] lg:text-[36px]">
              Из разговора — в{" "}
              <span className="text-[var(--accent)]">резюме и задачи</span>
            </h1>
            <p className="mt-2 max-w-[760px] text-[14.5px] leading-relaxed text-[var(--muted)] sm:text-[15.5px]">
              Вставьте текст встречи, чтобы быстро вспомнить, о чём договорились и
              кто за что отвечает. Ответственные и сроки указываются только если
              их прямо назвали.
            </p>
          </div>

          <div
            id="workspace"
            className="grid min-h-0 flex-1 gap-6 lg:grid-cols-2 lg:gap-7"
          >
            <MeetingInputCard
              value={transcript}
              textareaRef={textareaRef}
              validationError={validationError}
              statusNote={statusNote}
              isLoading={status === "loading"}
              onChange={handleTranscriptChange}
              onSubmit={handleSubmit}
              onSelectFile={handleSelectFile}
              onSelectSampleText={(text, label) =>
                applySafeText(text, `Подставлен пример «${label}».`)
              }
            />

            <div className="flex h-full min-h-0 min-w-0 flex-col">
              {status === "idle" && <ResultPlaceholder />}
              {status === "loading" && <LoadingSkeleton />}
              {status === "error" && (
                <ErrorBanner
                  message={requestError ?? "Произошла ошибка. Попробуйте ещё раз."}
                  onRetry={handleSubmit}
                  disabled={false}
                />
              )}
              {status === "success" && result !== null && (
                <SummaryResult
                  result={result}
                  overallDeadlineIso={overallDeadlineIso}
                  onJumpToTimestamp={handleJumpToTimestamp}
                  onUpdateTask={handleUpdateTask}
                  onUpdateOverallDeadline={handleUpdateOverallDeadline}
                />
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
