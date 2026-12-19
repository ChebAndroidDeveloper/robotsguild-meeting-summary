import { describe, expect, it } from "vitest";
import {
  formatDeadlineFromIso,
  getUpcomingWeekdayOptions,
  hasConcreteDate,
} from "@/lib/date-format";

describe("formatDeadlineFromIso", () => {
  it("форматирует корректную дату с днём недели на русском", () => {
    // 2026-12-22 — вторник
    expect(formatDeadlineFromIso("2026-12-22")).toBe("вт, 22 дек");
  });

  it("возвращает null для пустой или некорректной строки", () => {
    expect(formatDeadlineFromIso("")).toBeNull();
    expect(formatDeadlineFromIso("не дата")).toBeNull();
    expect(formatDeadlineFromIso("2026-02-31")).toBeNull();
  });
});

describe("hasConcreteDate", () => {
  it("отличает день недели без даты от конкретной даты", () => {
    expect(hasConcreteDate("до среды")).toBe(false);
    expect(hasConcreteDate("в четверг")).toBe(false);
    expect(hasConcreteDate("ср, 23 дек")).toBe(true);
    expect(hasConcreteDate("до 25 декабря")).toBe(true);
  });
});

describe("getUpcomingWeekdayOptions", () => {
  it("возвращает ближайшую и следующую дату для пятницы", () => {
    // 2026-12-19 — суббота
    const options = getUpcomingWeekdayOptions("пятница", new Date(2026, 11, 19));
    expect(options).toEqual([
      { label: "Ближайшая", iso: "2026-12-25", formatted: "пт, 25 дек" },
      { label: "Следующая", iso: "2027-01-01", formatted: "пт, 1 янв" },
    ]);
  });

  it("работает с разными падежами и возвращает пустой массив без дня недели", () => {
    const wed = getUpcomingWeekdayOptions("до среды", new Date(2026, 11, 19));
    expect(wed[0].iso).toBe("2026-12-23");
    expect(wed[1].iso).toBe("2026-12-30");
    expect(getUpcomingWeekdayOptions("завтра", new Date(2026, 11, 19))).toEqual([]);
  });
});
