import { describe, expect, it } from "vitest";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";
import {
  normalizeMeetingSummary,
  validateTranscriptInput,
} from "@/lib/validation";

describe("validateTranscriptInput", () => {
  it("отклоняет пустую строку", () => {
    const res = validateTranscriptInput("");
    expect(res.ok).toBe(false);
  });

  it("отклоняет строку из одних пробелов и переносов", () => {
    const res = validateTranscriptInput("   \n\t  ");
    expect(res.ok).toBe(false);
  });

  it("принимает короткий осмысленный текст", () => {
    const res = validateTranscriptInput("  Аня сделает макет.  ");
    expect(res).toEqual({ ok: true, value: "Аня сделает макет." });
  });

  it("отклоняет текст длиннее лимита", () => {
    const tooLong = "а".repeat(MAX_TRANSCRIPT_LENGTH + 1);
    const res = validateTranscriptInput(tooLong);
    expect(res.ok).toBe(false);
  });
});

describe("normalizeMeetingSummary", () => {
  it("обрезает пробелы, снимает скобки с тайминга и превращает пустые поля в null", () => {
    const normalized = normalizeMeetingSummary({
      summary: "  Команда договорилась выпустить первую версию в пятницу.  ",
      overallDeadline: "  пятница  ",
      tasks: [
        {
          title: "  подготовить макет ",
          assignee: " Аня ",
          deadline: "   ",
          sourceTime: " [00:00:38] ",
        },
        { title: "   ", assignee: "Борис", deadline: null, sourceTime: null },
      ],
    });

    expect(normalized).toEqual({
      summary: "Команда договорилась выпустить первую версию в пятницу.",
      overallDeadline: "пятница",
      tasks: [
        {
          title: "подготовить макет",
          assignee: "Аня",
          deadline: null,
          sourceTime: "00:00:38",
        },
      ],
    });
  });
});
