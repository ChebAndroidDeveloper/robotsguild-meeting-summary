import { MAX_TRANSCRIPT_LENGTH } from "@/lib/constants";

export const MAX_TEXT_FILE_BYTES = 256 * 1024;

const ALLOWED_EXTENSIONS = new Set([".txt", ".vtt", ".srt", ".md"]);

// Паттерны активного HTML/JS-кода, которые не встречаются в обычных расшифровках.
const SUSPICIOUS_CODE_PATTERNS = [
  /<script[\s>]/i,
  /<\/script>/i,
  /<iframe[\s>]/i,
  /javascript\s*:/i,
  /\bon(?:error|load|click|mouseover)\s*=/i,
];

// Убираем NUL и невидимые управляющие символы, сохраняя переносы строк и табы.
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export type SafeTextResult =
  | { ok: true; value: string }
  | { ok: false; message: string };

export function sanitizePlainText(raw: string): SafeTextResult {
  const normalized = raw.replace(/\r\n?/g, "\n").replace(CONTROL_CHARS_RE, "");

  if (normalized.trim().length === 0) {
    return {
      ok: false,
      message: "В тексте пусто — скопируйте или выберите расшифровку встречи.",
    };
  }

  for (const pattern of SUSPICIOUS_CODE_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        ok: false,
        message:
          "Обнаружен подозрительный HTML/JS-код. Вставьте обычный текст встречи без скриптов.",
      };
    }
  }

  if (normalized.length > MAX_TRANSCRIPT_LENGTH) {
    return {
      ok: false,
      message: `Текст длиннее лимита (${MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")} символов). Сократите файл и попробуйте снова.`,
    };
  }

  return { ok: true, value: normalized };
}

function hasAllowedExtension(fileName: string): boolean {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex === -1) {
    return false;
  }

  return ALLOWED_EXTENSIONS.has(fileName.slice(dotIndex).toLowerCase());
}

export async function readSafeTextFile(file: File): Promise<SafeTextResult> {
  const isTextMime =
    file.type === "" ||
    file.type.startsWith("text/") ||
    file.type === "application/x-subrip";

  if (!hasAllowedExtension(file.name) && !isTextMime) {
    return {
      ok: false,
      message: "Поддерживаются только текстовые файлы (.txt, .vtt, .srt, .md).",
    };
  }

  if (file.size === 0) {
    return { ok: false, message: "Выбранный файл пуст." };
  }

  if (file.size > MAX_TEXT_FILE_BYTES) {
    return {
      ok: false,
      message: "Файл слишком большой. Максимальный размер — 256 КБ.",
    };
  }

  const rawText = await file.text();
  return sanitizePlainText(rawText);
}
