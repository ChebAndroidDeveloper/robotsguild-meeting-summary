import type { MeetingSummary, MeetingTask } from "@/lib/types";

function formatTaskLine(task: MeetingTask): string {
  const details: string[] = [];

  if (task.deadline !== null) {
    details.push(`срок: ${task.deadline}`);
  }

  const timePrefix = task.sourceTime !== null ? `[${task.sourceTime}] ` : "";
  const assigneePrefix = task.assignee !== null ? `${task.assignee} — ` : "";
  const suffix = details.length > 0 ? ` (${details.join(", ")})` : "";

  return `- ${timePrefix}${assigneePrefix}${task.title}${suffix}`;
}

export function formatSummaryForCopy(result: MeetingSummary): string {
  const lines: string[] = ["Резюме встречи", result.summary, "", "Задачи"];

  if (result.overallDeadline !== null) {
    lines.push(`Общий срок: ${result.overallDeadline}`);
  }

  if (result.tasks.length === 0) {
    lines.push("На встрече задачи не обсуждались.");
  } else {
    for (const task of result.tasks) {
      lines.push(formatTaskLine(task));
    }
  }

  return lines.join("\n");
}

// Формат для скачивания в .txt: один абзац резюме, затем задачи с подстроками.
export function formatSummaryForTxt(result: MeetingSummary): string {
  const blocks: string[] = [
    `Резюме встречи\n${result.summary}`,
  ];

  const taskSection: string[] = ["Задачи"];
  if (result.overallDeadline !== null) {
    taskSection.push(`Общий срок: ${result.overallDeadline}`);
  }

  if (result.tasks.length === 0) {
    taskSection.push("На встрече задачи не обсуждались.");
    blocks.push(taskSection.join("\n"));
    return blocks.join("\n\n");
  }

  blocks.push(taskSection.join("\n"));

  result.tasks.forEach((task, index) => {
    const taskLines: string[] = [
      `${index + 1}. ${task.title}`,
      `Исполнитель: ${task.assignee ?? "не указан"}`,
      `Срок: ${task.deadline ?? "не указан"}`,
    ];

    if (task.sourceTime !== null) {
      taskLines.push(`Тайминг: ${task.sourceTime}`);
    }

    blocks.push(taskLines.join("\n"));
  });

  return blocks.join("\n\n");
}
