// lib/utils/sanitize.ts
// Sanitasi input untuk mencegah XSS — digunakan di Server Actions

/**
 * Strip semua HTML tags dari string
 * Mencegah XSS jika output dirender ke HTML tanpa escape
 */
export function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')         // hapus semua HTML tags
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .trim()
}

/**
 * Encode HTML entities — untuk output yang aman ditampilkan ke HTML
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

/**
 * Sanitasi string input teks biasa:
 * - Trim whitespace
 * - Strip HTML tags
 * - Batasi panjang karakter
 */
export function sanitizeText(input: string | null | undefined, maxLength = 500): string {
  if (!input) return ''
  return stripHtml(String(input)).slice(0, maxLength)
}

/**
 * Sanitasi khusus untuk field teks panjang (catatan, keluhan, alamat)
 * Mempertahankan newline tapi strip HTML
 */
export function sanitizeLongText(input: string | null | undefined, maxLength = 2000): string {
  if (!input) return ''
  const stripped = String(input)
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .slice(0, maxLength)
    .trim()
  return stripped
}

/**
 * Validasi dan sanitasi format tanggal (YYYY-MM-DD)
 */
export function sanitizeDate(input: string | null | undefined): string | null {
  if (!input) return null
  const cleaned = String(input).trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return null
  const date = new Date(cleaned)
  if (isNaN(date.getTime())) return null
  return cleaned
}

/**
 * Validasi format tekanan darah (120/80)
 */
export function sanitizeTekananDarah(input: string | null | undefined): string | null {
  if (!input) return null
  const cleaned = String(input).trim()
  if (!/^\d{2,3}\/\d{2,3}$/.test(cleaned)) return null
  return cleaned
}
