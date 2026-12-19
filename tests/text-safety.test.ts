import { describe, expect, it } from "vitest";
import { sanitizePlainText } from "@/lib/text-safety";

describe("sanitizePlainText", () => {
  it("пропускает обычную расшифровку с таймингами и переносами", () => {
    const res = sanitizePlainText("[00:00:14] Артём: Привет.\r\n[00:00:38] Ольга: Ок.");
    expect(res).toEqual({
      ok: true,
      value: "[00:00:14] Артём: Привет.\n[00:00:38] Ольга: Ок.",
    });
  });

  it("вырезает нулевые и управляющие символы", () => {
    const res = sanitizePlainText("Артём:\u0000 привет\u0007");
    expect(res).toEqual({ ok: true, value: "Артём: привет" });
  });

  it("отклоняет пустой текст и пробелы", () => {
    expect(sanitizePlainText("   \n\t ").ok).toBe(false);
  });

  it("блокирует явный HTML/JS-код со script", () => {
    const res = sanitizePlainText("Привет <script>alert(1)</script>");
    expect(res.ok).toBe(false);
  });

  it("не ругается на обычное упоминание слова script в разговоре", () => {
    const res = sanitizePlainText("[00:01:00] Аня: Проверим script сборки завтра.");
    expect(res.ok).toBe(true);
  });
});
