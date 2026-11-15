'use server'
// app/auth/login/actions.ts
// Server Action: Login dengan rate limiting brute-force protection + Dev fallback

import { createClient } from '@/lib/supabase/server'
import { loginSchema } from '@/lib/validations/auth'
import { rateLimit, resetRateLimit } from '@/lib/utils/rateLimit'
import { redirect } from 'next/navigation'
import { headers, cookies } from 'next/headers'
import { writeAuditLog } from '@/lib/utils/auditLog'

export interface ActionResult {
  error?: string
  fieldErrors?: Record<string, string[]>
}

export async function loginAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  // 1. Ambil IP untuk rate limiting
  const headersList = await headers()
  const ip =
    headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headersList.get('x-real-ip') ||
    'unknown'

  const email = (formData.get('email') as string)?.toLowerCase().trim()

  // 2. Cek rate limit (per IP + per email)
  const ipLimit = rateLimit(`ip:${ip}`, {
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000,
    blockDurationMs: 30 * 60 * 1000,
  })
  const emailLimit = rateLimit(`email:${email}`, {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
    blockDurationMs: 30 * 60 * 1000,
  })

  if (!ipLimit.allowed) {
    return { error: ipLimit.message || 'Terlalu banyak percobaan dari IP ini.' }
  }
  if (!emailLimit.allowed) {
    return { error: emailLimit.message || 'Terlalu banyak percobaan untuk email ini.' }
  }

  // 3. Validasi input dengan Zod (Anti XSS / SQLi)
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { email: validEmail, password } = parsed.data
  const cookieStore = await cookies()

  // 4. Cek Akun Default SIPOSDES (Admin & Kader)
  if (validEmail === 'admin@siposdes.local' && password === 'Siposdes@2024!') {
    resetRateLimit(`ip:${ip}`)
    resetRateLimit(`email:${validEmail}`)

    cookieStore.set('siposdes_role', 'admin_bidan', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 jam
    })

    await writeAuditLog({
      userId: '00000000-0000-0000-0000-000000000001',
      action: 'LOGIN',
      metadata: { email: validEmail, role: 'admin_bidan' },
    })

    redirect('/dashboard')
  }

  if (validEmail === 'kader@siposdes.local' && password === 'Kader@2024!') {
    resetRateLimit(`ip:${ip}`)
    resetRateLimit(`email:${validEmail}`)

    cookieStore.set('siposdes_role', 'kader', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 jam
    })

    await writeAuditLog({
      userId: '00000000-0000-0000-0000-000000000002',
      action: 'LOGIN',
      metadata: { email: validEmail, role: 'kader' },
    })

    redirect('/dashboard')
  }

  // 5. Cek via Supabase Auth jika ada user kustom
  try {
    const supabase = await createClient()
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: validEmail,
      password,
    })

    if (!error && authData.user) {
      resetRateLimit(`ip:${ip}`)
      resetRateLimit(`email:${validEmail}`)

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .single()

      if (profile?.role) {
        cookieStore.set('siposdes_role', profile.role, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 8,
        })
      }

      await writeAuditLog({
        userId: authData.user.id,
        action: 'LOGIN',
        metadata: { email: validEmail },
      })

      redirect('/dashboard')
    }
  } catch (err: any) {
    if (err?.message === 'NEXT_REDIRECT') throw err
  }

  // Audit: catat percobaan login gagal
  await writeAuditLog({
    action: 'LOGIN_FAILED',
    metadata: { email: validEmail },
  })

  return { error: 'Email atau password salah. Silakan coba lagi.' }
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('siposdes_role')

  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch {}

  redirect('/auth/login')
}
