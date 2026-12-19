import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitBuckets } from "@/lib/server/rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it("пропускает запросы в пределах лимита и блокирует лишний", () => {
    expect(checkRateLimit("1.2.3.4", 1000, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit("1.2.3.4", 2000, 2, 10_000).allowed).toBe(true);

    const blocked = checkRateLimit("1.2.3.4", 3000, 2, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBe(8);
  });

  it("сбрасывает счётчик после окончания окна", () => {
    expect(checkRateLimit("1.2.3.4", 1000, 1, 5_000).allowed).toBe(true);
    expect(checkRateLimit("1.2.3.4", 2000, 1, 5_000).allowed).toBe(false);
    expect(checkRateLimit("1.2.3.4", 6001, 1, 5_000).allowed).toBe(true);
  });
});
