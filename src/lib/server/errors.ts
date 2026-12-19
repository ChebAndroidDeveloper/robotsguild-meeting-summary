import OpenAI from "openai";

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly userMessage: string;

  constructor(status: number, code: string, userMessage: string) {
    super(userMessage);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.userMessage = userMessage;
  }
}

export function mapOpenAIError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (
    error instanceof OpenAI.APIConnectionTimeoutError ||
    (error instanceof Error && error.name === "AbortError")
  ) {
    return new AppError(
      504,
      "OPENAI_TIMEOUT",
      "Модель отвечает слишком долго. Попробуйте повторить запрос чуть позже.",
    );
  }

  if (error instanceof OpenAI.AuthenticationError) {
    return new AppError(
      502,
      "OPENAI_AUTH_ERROR",
      "Сервис обработки временно недоступен из-за настроек API-ключа на сервере.",
    );
  }

  if (error instanceof OpenAI.RateLimitError) {
    return new AppError(
      429,
      "OPENAI_RATE_LIMIT",
      "Сейчас превышен лимит запросов к ИИ-сервису. Подождите немного и попробуйте снова.",
    );
  }

  if (error instanceof OpenAI.APIConnectionError) {
    return new AppError(
      502,
      "OPENAI_CONNECTION_ERROR",
      "Не удалось подключиться к ИИ-сервису. Попробуйте повторить запрос.",
    );
  }

  if (error instanceof OpenAI.APIError) {
    if (error.status === 401 || error.status === 403) {
      return new AppError(
        502,
        "OPENAI_AUTH_ERROR",
        "Сервис обработки временно недоступен из-за настроек доступа к ИИ-сервису.",
      );
    }

    if (error.status === 429) {
      return new AppError(
        429,
        "OPENAI_RATE_LIMIT",
        "Сейчас превышен лимит запросов к ИИ-сервису. Подождите немного и попробуйте снова.",
      );
    }

    return new AppError(
      502,
      "OPENAI_API_ERROR",
      "ИИ-сервис временно вернул ошибку. Ваш текст сохранён — попробуйте ещё раз.",
    );
  }

  return new AppError(
    500,
    "INTERNAL_ERROR",
    "Произошла внутренняя ошибка при обработке встречи. Попробуйте ещё раз.",
  );
}
