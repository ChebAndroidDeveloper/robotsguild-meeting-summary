import { describe, expect, it } from "vitest";
import {
  formatSummaryForCopy,
  formatSummaryForTxt,
} from "@/lib/format-result";

describe("formatSummaryForCopy", () => {
  it("корректно форматирует задачи без выдумывания сроков", () => {
    const text = formatSummaryForCopy({
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      overallDeadline: "пятница",
      tasks: [
        {
          title: "подготовить макет",
          assignee: "Аня",
          deadline: null,
          sourceTime: null,
        },
        {
          title: "проверить форму",
          assignee: "Борис",
          deadline: null,
          sourceTime: null,
        },
      ],
    });

    expect(text).toBe(
      [
        "Резюме встречи",
        "Команда договорилась выпустить первую версию в пятницу.",
        "",
        "Задачи",
        "Общий срок: пятница",
        "- Аня — подготовить макет",
        "- Борис — проверить форму",
      ].join("\n"),
    );
  });

  it("добавляет тайминг и срок, обрабатывает задачу без ответственного", () => {
    const text = formatSummaryForCopy({
      summary: "Обсудили запуск.",
      overallDeadline: null,
      tasks: [
        {
          title: "сверить расчёты",
          assignee: "Дмитрий",
          deadline: "четверг",
          sourceTime: "00:01:05",
        },
        {
          title: "поправить письмо",
          assignee: null,
          deadline: null,
          sourceTime: "00:01:28",
        },
      ],
    });

    expect(text).toContain("- [00:01:05] Дмитрий — сверить расчёты (срок: четверг)");
    expect(text).toContain("- [00:01:28] поправить письмо");
  });

  it("прямо пишет, если задач нет", () => {
    const text = formatSummaryForCopy({
      summary: "Только обменялись мнениями.",
      overallDeadline: null,
      tasks: [],
    });

    expect(text).toContain("На встрече задачи не обсуждались.");
  });
});

describe("formatSummaryForTxt", () => {
  it("формирует txt-файл с абзацем резюме и задачами с подстроками", () => {
    const text = formatSummaryForTxt({
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      overallDeadline: "пятница",
      tasks: [
        {
          title: "Подготовить макет",
          assignee: "Аня",
          deadline: null,
          sourceTime: "00:00:38",
        },
      ],
    });

    expect(text).toBe(
      [
        "Резюме встречи\nКоманда договорилась выпустить первую версию в пятницу.",
        "Задачи\nОбщий срок: пятница",
        "1. Подготовить макет\nИсполнитель: Аня\nСрок: не указан\nТайминг: 00:00:38",
      ].join("\n\n"),
    );
  });
});
