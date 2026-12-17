// Per-instance best-effort token-bucket rate limiter for Vercel serverless API routes.
// Webhook endpoints should NOT use this middleware so signed retry bursts are never throttled.

const buckets = new Map()
const MAX_BUCKETS = 5000
const BUCKET_TTL_MS = 300_000

function cleanupBuckets(now) {
  if (buckets.size < MAX_BUCKETS) return
  for (const [key, b] of buckets.entries()) {
    if (now - b.updatedAt > BUCKET_TTL_MS) buckets.delete(key)
  }
}

export function getClientIp(request) {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const parts = xff.split(',')
    const last = parts[parts.length - 1]?.trim()
    if (last) return last
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

export function checkRateLimit(ip, { limit = 30, windowMs = 60_000, now = Date.now() } = {}) {
  cleanupBuckets(now)
  const refillPerMs = limit / windowMs
  const b = buckets.get(ip)
  if (!b) {
    buckets.set(ip, { tokens: limit - 1, updatedAt: now })
    return true
  }
  b.tokens = Math.min(limit, b.tokens + Math.max(0, now - b.updatedAt) * refillPerMs)
  b.updatedAt = now
  if (b.tokens >= 1) {
    b.tokens -= 1
    return true
  }
  return false
}

export function resetRateLimitsForTest() {
  buckets.clear()
}
