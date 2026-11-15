// next.config.ts
// Konfigurasi Next.js — Security Headers lengkap (Fase 5)

import type { NextConfig } from 'next'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://*.supabase.co'
const supabaseHost = supabaseUrl.replace('https://', '')

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self' https://${supabaseHost} wss://${supabaseHost} https://*.supabase.co wss://*.supabase.co;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
  upgrade-insecure-requests;
`.replace(/\n/g, ' ').trim()

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // ── Mencegah Clickjacking ─────────────────────────────
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // ── Mencegah MIME Sniffing ────────────────────────────
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // ── XSS Filter (browser lama) ─────────────────────────
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // ── Referrer Policy ───────────────────────────────────
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // ── Content Security Policy ───────────────────────────
          {
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy,
          },
          // ── HSTS: paksa HTTPS (aktif di production) ───────────
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // ── Batasi akses fitur browser berbahaya ──────────────
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          // ── Cegah DNS Prefetching ─────────────────────────────
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'off',
          },
        ],
      },
    ]
  },

  // Aktifkan strict mode React untuk deteksi dini bug keamanan
  reactStrictMode: true,

  // Hapus header X-Powered-By agar tidak bocorkan stack teknologi
  poweredByHeader: false,
}

export default nextConfig
