// Simple in-memory rate limiter (for production use Redis or Upstash)
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { allowed: boolean; remainingAttempts: number; resetAt: number } {
  const now = Date.now();
  const record = attempts.get(key);

  if (!record || record.resetAt < now) {
    // Fresh window
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remainingAttempts: maxAttempts - 1, resetAt: now + windowMs };
  }

  if (record.count >= maxAttempts) {
    return { allowed: false, remainingAttempts: 0, resetAt: record.resetAt };
  }

  record.count++;
  return {
    allowed: true,
    remainingAttempts: maxAttempts - record.count,
    resetAt: record.resetAt,
  };
}

export function resetRateLimit(key: string): void {
  attempts.delete(key);
}

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of Array.from(attempts.entries())) {
    if (value.resetAt < now) {
      attempts.delete(key);
    }
  }
}, 60 * 1000);
