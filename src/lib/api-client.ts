import { CLIENT_TIMEOUT_MS } from "@/lib/constants";
import type { ApiErrorResponse, MeetingSummary } from "@/lib/types";

export class ClientRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClientRequestError";
  }
}

export async function requestMeetingSummary(
  transcript: string,
): Promise<MeetingSummary> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  try {
    const response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | MeetingSummary
      | ApiErrorResponse
      | null;

    if (!response.ok) {
      const message =
        data && "error" in data && typeof data.error === "string"
          ? data.error
          : "Не удалось обработать встречу. Попробуйте ещё раз.";
      throw new ClientRequestError(message);
    }

    if (!data || !("summary" in data) || !Array.isArray(data.tasks)) {
      throw new ClientRequestError(
        "Сервер вернул неожиданный ответ. Попробуйте повторить запрос.",
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ClientRequestError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ClientRequestError(
        "Сервер не ответил вовремя. Попробуйте повторить запрос.",
      );
    }

    throw new ClientRequestError(
      "Не удалось связаться с сервером. Проверьте интернет и попробуйте снова.",
    );
  } finally {
    clearTimeout(timer);
  }
}
