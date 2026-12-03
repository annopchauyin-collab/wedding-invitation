import crypto from "crypto";
import type { NextRequest } from "next/server";

interface Bucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __weddingRateLimitStore?: Map<string, Bucket>;
};

function getStore(): Map<string, Bucket> {
  if (!globalForRateLimit.__weddingRateLimitStore) {
    globalForRateLimit.__weddingRateLimitStore = new Map();
  }
  return globalForRateLimit.__weddingRateLimitStore;
}

export function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "127.0.0.1";
}

export function getClientIpHash(request: NextRequest): string {
  const ip = getClientIp(request);
  const salt = process.env.SESSION_SECRET || "wedding-ip-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${ip}`)
    .digest("hex")
    .slice(0, 16);
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const store = getStore();
  const now = Date.now();
  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    store.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  store.set(key, bucket);

  // Periodic cleanup if store grows large
  if (store.size > 2000) {
    for (const [k, b] of store.entries()) {
      if (b.timestamps.every((t) => now - t >= windowMs)) {
        store.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
