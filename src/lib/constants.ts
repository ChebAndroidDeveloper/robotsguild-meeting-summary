// Общие лимиты для клиента и сервера.
export const MAX_TRANSCRIPT_LENGTH = 20_000;
export const MAX_REQUEST_BODY_BYTES = 128 * 1024;

// Таймауты для обращения к API и OpenAI.
export const OPENAI_TIMEOUT_MS = 30_000;
export const CLIENT_TIMEOUT_MS = 40_000;

// Базовое ограничение частоты запросов с одного IP.
export const RATE_LIMIT_MAX_REQUESTS = 10;
export const RATE_LIMIT_WINDOW_MS = 60_000;

// Модель по умолчанию (переопределяется через OPENAI_MODEL).
export const DEFAULT_OPENAI_MODEL = "gpt-6.2-sol";
export const MAX_OUTPUT_TOKENS = 1_500;
