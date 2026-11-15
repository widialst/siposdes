// lib/utils/rateLimit.ts
// Rate Limiter in-memory untuk mencegah brute-force attack pada login
// Untuk production: ganti dengan Upstash Redis atau Vercel KV

interface RateLimitRecord {
  count: number
  resetAt: number
  blockedUntil?: number
}

const store = new Map<string, RateLimitRecord>()

// Bersihkan record yang sudah expired setiap 5 menit
setInterval(() => {
  const now = Date.now()
  store.forEach((record, key) => {
    if (record.resetAt < now && (!record.blockedUntil || record.blockedUntil < now)) {
      store.delete(key)
    }
  })
}, 5 * 60 * 1000)

interface RateLimitOptions {
  maxAttempts: number       // Maks percobaan sebelum di-block
  windowMs: number          // Jendela waktu (ms)
  blockDurationMs: number   // Durasi block setelah melebihi limit
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
  blockedUntil?: number
  message?: string
}

export function rateLimit(
  identifier: string,          // IP atau email user
  options: RateLimitOptions = {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,  // 15 menit
    blockDurationMs: 30 * 60 * 1000, // Block 30 menit
  }
): RateLimitResult {
  const now = Date.now()
  const key = `ratelimit:${identifier}`
  const record = store.get(key)

  // Cek apakah sedang di-block (brute-force detected)
  if (record?.blockedUntil && record.blockedUntil > now) {
    const minutesLeft = Math.ceil((record.blockedUntil - now) / 60000)
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.resetAt,
      blockedUntil: record.blockedUntil,
      message: `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutesLeft} menit.`,
    }
  }

  // Reset jika window sudah berakhir
  if (!record || record.resetAt < now) {
    store.set(key, {
      count: 1,
      resetAt: now + options.windowMs,
    })
    return {
      allowed: true,
      remaining: options.maxAttempts - 1,
      resetAt: now + options.windowMs,
    }
  }

  // Tambah hitungan
  record.count += 1

  // Block jika melebihi limit
  if (record.count > options.maxAttempts) {
    record.blockedUntil = now + options.blockDurationMs
    store.set(key, record)
    const minutesLeft = Math.ceil(options.blockDurationMs / 60000)
    return {
      allowed: false,
      remaining: 0,
      resetAt: record.resetAt,
      blockedUntil: record.blockedUntil,
      message: `Akun sementara diblokir karena terlalu banyak percobaan. Coba lagi dalam ${minutesLeft} menit.`,
    }
  }

  store.set(key, record)
  return {
    allowed: true,
    remaining: options.maxAttempts - record.count,
    resetAt: record.resetAt,
  }
}

// Reset rate limit setelah login berhasil
export function resetRateLimit(identifier: string): void {
  store.delete(`ratelimit:${identifier}`)
}
