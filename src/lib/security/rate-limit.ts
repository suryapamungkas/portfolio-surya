import crypto from 'node:crypto';

interface Bucket {
  timestamps: number[];
}

const PROCESS_SALT = crypto.randomBytes(16).toString('hex');
const MAX_KEYS = 5000;
const store = new Map<string, Bucket>();

/**
 * Hashes a client IP address with a per-process salt so raw IP addresses are never stored.
 */
export function hashClientIp(ip: string): string {
  return crypto.createHash('sha256').update(`${PROCESS_SALT}:${ip}`).digest('hex');
}

/**
 * Extracts a best-effort client IP from standard proxy headers.
 */
export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return '127.0.0.1';
}

/**
 * Enforces an in-memory sliding window limit per hashed IP (bounded map size).
 * Distributed KV rate limiting (Upstash) is logged as BLOCKED(owner) for production multi-region parity.
 */
export function checkRateLimit(
  keyPrefix: string,
  ip: string,
  maxRequests: number,
  windowMs: number,
  now: number = Date.now(),
): { allowed: boolean; remaining: number; resetMs: number } {
  const key = `${keyPrefix}:${hashClientIp(ip)}`;
  const cutoff = now - windowMs;
  const existing = store.get(key);
  const timestamps = (existing?.timestamps ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(1000, oldest + windowMs - now),
    };
  }

  timestamps.push(now);
  if (store.size >= MAX_KEYS && !store.has(key)) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }
  store.set(key, { timestamps });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - timestamps.length),
    resetMs: windowMs,
  };
}
