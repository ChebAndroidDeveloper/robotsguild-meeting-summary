import { z } from "zod";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import type { MeetingSummary } from "@/lib/types";

// OpenAI Structured Outputs в strict-режиме требует .nullable() вместо .optional().
export const meetingTaskSchema = z.object({
  title: z
    .string()
    .describe("Краткая формулировка задачи в инфинитиве или как понятное действие."),
  assignee: z
    .string()
    .nullable()
    .describe("Имя ответственного, только если оно прямо названо для этой задачи. Иначе null."),
  deadline: z
    .string()
    .nullable()
    .describe("Срок выполнения именно этой задачи, только если он прямо назван. Иначе null."),
  sourceTime: z
    .string()
    .nullable()
    .describe(
      "Тайминг реплики в записи (например, 00:00:38), откуда взята задача. Только если тайминги есть в тексте, иначе null.",
    ),
});

export const meetingSummarySchema = z.object({
  summary: z
    .string()
    .describe("Краткое резюме встречи на русском языке (1-4 предложения)."),
  overallDeadline: z
    .string()
    .nullable()
    .describe(
      "Общий срок проекта, релиза или показа (например, пятница, понедельник), только если он прямо назван на встрече. Иначе null.",
    ),
  tasks: z
    .array(meetingTaskSchema)
    .describe("Список конкретных задач. Если задачи не обсуждались — пустой массив."),
});

export type ValidationResult =
  | { ok: true; value: string }
  | { ok: false; message: string };

export function validateTranscriptInput(input: unknown): ValidationResult {
  if (typeof input !== "string") {
    return { ok: false, message: "Передайте текст встречи строкой." };
  }

  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return {
      ok: false,
      message:
        "Вставьте текст (ctrl+v), выберите файл или нажмите «Пример текста».",
    };
  }

  if (trimmed.length > MAX_TRANSCRIPT_LENGTH) {
    return {
      ok: false,
      message: `Текст слишком длинный. Максимум — ${MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")} символов.`,
    };
  }

  return { ok: true, value: trimmed };
}

function cleanNullableText(value: string | null): string | null {
  if (value === null) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function cleanSourceTime(value: string | null): string | null {
  const cleaned = cleanNullableText(value);
  if (cleaned === null) {
    return null;
  }

  // Убираем возможные квадратные скобки вроде [00:01:05], оставляя саму отметку.
  const withoutBrackets = cleaned.replace(/^\[|\]$/g, "").trim();
  return withoutBrackets.length > 0 ? withoutBrackets : null;
}

export function normalizeMeetingSummary(raw: MeetingSummary): MeetingSummary {
  const summary = raw.summary.trim();
  const overallDeadline = cleanNullableText(raw.overallDeadline);
  const tasks = raw.tasks
    .map((task) => ({
      title: task.title.trim(),
      assignee: cleanNullableText(task.assignee),
      deadline: cleanNullableText(task.deadline),
      sourceTime: cleanSourceTime(task.sourceTime),
    }))
    .filter((task) => task.title.length > 0);

  return { summary, overallDeadline, tasks };
}
