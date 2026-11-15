// lib/supabase/server.ts
// Supabase client untuk SERVER (Server Component, API Route, Server Action)
// Cookie HttpOnly dikelola otomatis oleh @supabase/ssr (aman dari XSS)

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Client biasa (pakai anon key + RLS)
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<any>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,   // Proteksi XSS: JS tidak bisa akses cookie
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
              })
            )
          } catch {
            // Server Component tidak bisa set cookie — diabaikan
          }
        },
      },
    }
  )
}

// Admin client (pakai service role key — bypass RLS)
// HANYA gunakan di server-side untuk operasi admin seperti audit log
export async function createAdminClient() {
  const cookieStore = await cookies()

  return createServerClient<any>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
