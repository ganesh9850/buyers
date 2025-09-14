import { LRUCache } from 'lru-cache'
import { NextRequest, NextResponse } from 'next/server'

const rateLimitWindow = 60 * 1000 // 1 minute
const maxRequests = 10

const cache = new LRUCache<string, { count: number; lastRequest: number }>({
  max: 5000,
  ttl: rateLimitWindow,
})

export function rateLimiter(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown'
  const now = Date.now()

  let entry = cache.get(ip)
  if (!entry) {
    entry = { count: 1, lastRequest: now }
    cache.set(ip, entry)
    return null
  }

  if (now - entry.lastRequest > rateLimitWindow) {
    entry.count = 1
    entry.lastRequest = now
    cache.set(ip, entry)
    return null
  }

  entry.count += 1
  if (entry.count > maxRequests) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  cache.set(ip, entry)
  return null
}
