import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import {
  DEFAULT_OPENAI_MODEL,
  MAX_OUTPUT_TOKENS,
  OPENAI_TIMEOUT_MS,
} from "@/lib/constants";
import { AppError } from "@/lib/server/errors";
import { MEETING_SYSTEM_PROMPT } from "@/lib/server/prompt";
import type { MeetingSummary } from "@/lib/types";
import {
  meetingSummarySchema,
  normalizeMeetingSummary,
} from "@/lib/validation";

let cachedClient: OpenAI | null = null;
let cachedApiKey: string | null = null;

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new AppError(
      503,
      "MISSING_API_KEY",
      "На сервере не настроен OPENAI_API_KEY. Добавьте ключ в переменные окружения и перезапустите приложение.",
    );
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new OpenAI({
      apiKey,
      timeout: OPENAI_TIMEOUT_MS,
      maxRetries: 1,
    });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

function getModelName(): string {
  const configured = process.env.OPENAI_MODEL?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_OPENAI_MODEL;
}

export async function summarizeWithOpenAI(
  transcript: string,
): Promise<MeetingSummary> {
  const client = getOpenAIClient();
  const model = getModelName();

  const response = await client.responses.parse({
    model,
    reasoning: { effort: "low" },
    max_output_tokens: MAX_OUTPUT_TOKENS,
    input: [
      { role: "system", content: MEETING_SYSTEM_PROMPT },
      { role: "user", content: transcript },
    ],
    text: {
      format: zodTextFormat(meetingSummarySchema, "meeting_summary"),
    },
  });

  if (response.status === "incomplete") {
    throw new AppError(
      502,
      "OPENAI_INCOMPLETE",
      "Модель не успела дописать ответ целиком. Попробуйте сократить текст или повторить запрос.",
    );
  }

  const parsed = response.output_parsed;

  if (!parsed) {
    throw new AppError(
      502,
      "OPENAI_EMPTY_RESULT",
      "Модель не вернула структурированный результат. Попробуйте переформулировать текст или повторить запрос.",
    );
  }

  const result = normalizeMeetingSummary(parsed);

  if (result.summary.length === 0) {
    throw new AppError(
      502,
      "OPENAI_EMPTY_SUMMARY",
      "Не удалось составить резюме по этому тексту. Попробуйте повторить запрос.",
    );
  }

  return result;
}
