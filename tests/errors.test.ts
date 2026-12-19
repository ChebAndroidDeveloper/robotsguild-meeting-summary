import OpenAI from "openai";
import { describe, expect, it } from "vitest";
import { AppError, mapOpenAIError } from "@/lib/server/errors";

describe("mapOpenAIError", () => {
  it("пропускает AppError без изменений", () => {
    const original = new AppError(400, "INVALID_INPUT", "Введите текст.");
    expect(mapOpenAIError(original)).toBe(original);
  });

  it("переводит таймаут в 504", () => {
    const error = new OpenAI.APIConnectionTimeoutError({ message: "timeout" });
    const mapped = mapOpenAIError(error);
    expect(mapped.status).toBe(504);
    expect(mapped.code).toBe("OPENAI_TIMEOUT");
  });

  it("не раскрывает детали при ошибке авторизации", () => {
    const error = new OpenAI.AuthenticationError(
      401,
      { error: { message: "bad key sk-secret" } },
      "bad key sk-secret",
      new Headers(),
    );
    const mapped = mapOpenAIError(error);
    expect(mapped.status).toBe(502);
    expect(mapped.userMessage).not.toContain("sk-secret");
  });

  it("возвращает понятную ошибку для неизвестного сбоя", () => {
    const mapped = mapOpenAIError(new Error("boom"));
    expect(mapped.status).toBe(500);
    expect(mapped.code).toBe("INTERNAL_ERROR");
  });
});
