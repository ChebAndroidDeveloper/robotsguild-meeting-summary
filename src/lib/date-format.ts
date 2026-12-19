const WEEKDAY_FORMAT = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const DATE_FORMAT = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
});

// Преобразует YYYY-MM-DD из <input type="date"> в короткий формат «вт, 22 дек».
export function formatDeadlineFromIso(isoDate: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  const weekday = WEEKDAY_FORMAT.format(date).replace(/\.$/, "");
  const shortDate = DATE_FORMAT.format(date).replace(/\.$/, "");
  return `${weekday}, ${shortDate}`;
}

// Если в сроке есть хотя бы одна цифра (например, «23 дек» или «25.12»),
// считаем, что конкретная дата уже указана.
export function hasConcreteDate(deadline: string): boolean {
  return /\d/.test(deadline);
}

export interface WeekdayOption {
  label: string;
  iso: string;
  formatted: string;
}

const WEEKDAY_STEMS: Array<{ stem: string; dayIndex: number }> = [
  { stem: "воскресен", dayIndex: 0 },
  { stem: "понедельник", dayIndex: 1 },
  { stem: "вторник", dayIndex: 2 },
  { stem: "сред", dayIndex: 3 },
  { stem: "четверг", dayIndex: 4 },
  { stem: "пятниц", dayIndex: 5 },
  { stem: "суббот", dayIndex: 6 },
];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Возвращает две ближайшие даты для дня недели, упомянутого в строке срока.
export function getUpcomingWeekdayOptions(
  deadline: string,
  baseDate: Date = new Date(),
): WeekdayOption[] {
  const normalized = deadline.toLowerCase();
  const found = WEEKDAY_STEMS.find((item) => normalized.includes(item.stem));
  if (!found) {
    return [];
  }

  const today = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
  );
  let delta = (found.dayIndex - today.getDay() + 7) % 7;
  if (delta === 0) {
    delta = 7;
  }

  const nearest = new Date(today);
  nearest.setDate(today.getDate() + delta);

  const following = new Date(nearest);
  following.setDate(nearest.getDate() + 7);

  const nearestIso = toIsoDate(nearest);
  const followingIso = toIsoDate(following);

  return [
    {
      label: "Ближайшая",
      iso: nearestIso,
      formatted: formatDeadlineFromIso(nearestIso) ?? nearestIso,
    },
    {
      label: "Следующая",
      iso: followingIso,
      formatted: formatDeadlineFromIso(followingIso) ?? followingIso,
    },
  ];
}
