import { NextResponse } from "next/server";
import { MAX_REQUEST_BODY_BYTES } from "@/lib/constants";
import { AppError, mapOpenAIError } from "@/lib/server/errors";
import { summarizeWithOpenAI } from "@/lib/server/openai";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { validateTranscriptInput } from "@/lib/validation";

export const runtime = "nodejs";
export const maxDuration = 45;

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) {
    return true;
  }

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function readJsonPayload(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new AppError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Ожидался JSON-запрос.",
    );
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_REQUEST_BODY_BYTES) {
    throw new AppError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Размер запроса превышает допустимый лимит.",
    );
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new AppError(400, "INVALID_JSON", "Не удалось прочитать JSON-запрос.");
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      throw new AppError(403, "FORBIDDEN_ORIGIN", "Запрос с этого домена запрещён.");
    }

    const clientIp = getClientIp(request);
    const limit = checkRateLimit(clientIp);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Слишком много запросов подряд. Повторите попытку через ${limit.retryAfterSec} сек.`,
          code: "RATE_LIMITED",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        },
      );
    }

    const body = await readJsonPayload(request);
    const transcript =
      body && typeof body === "object" && "transcript" in body
        ? (body as { transcript: unknown }).transcript
        : undefined;

    const validation = validateTranscriptInput(transcript);
    if (!validation.ok) {
      throw new AppError(400, "INVALID_INPUT", validation.message);
    }

    const result = await summarizeWithOpenAI(validation.value);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const appError = mapOpenAIError(error);

    if (appError.status >= 500) {
      console.error("[/api/summarize]", appError.code, error);
    }

    return NextResponse.json(
      { error: appError.userMessage, code: appError.code },
      { status: appError.status },
    );
  }
}
