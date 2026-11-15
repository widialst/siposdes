// lib/supabase/client.ts
// Supabase client untuk BROWSER (Client Component)
// Menggunakan @supabase/ssr untuk manajemen cookie yang aman

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient<any>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
