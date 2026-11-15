'use server'
// app/(auth)/register/actions.ts
// Server Action: Register user baru dengan validasi ketat

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { registerSchema } from '@/lib/validations/auth'
import { rateLimit } from '@/lib/utils/rateLimit'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export interface ActionResult {
  error?: string
  success?: string
  fieldErrors?: Record<string, string[]>
}

export async function registerAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  // 1. Rate limit: maks 3 registrasi per IP per jam
  const headersList = await headers()
  const ip =
    headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'

  const limit = rateLimit(`register:${ip}`, {
    maxAttempts: 3,
    windowMs: 60 * 60 * 1000,     // 1 jam
    blockDurationMs: 60 * 60 * 1000,
  })

  if (!limit.allowed) {
    return { error: limit.message || 'Terlalu banyak percobaan registrasi.' }
  }

  // 2. Validasi input dengan Zod
  const parsed = registerSchema.safeParse({
    nama_lengkap: formData.get('nama_lengkap'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
    role: formData.get('role'),
    nip: formData.get('nip') || '',
    no_hp: formData.get('no_hp') || '',
  })

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { email, password, nama_lengkap, role, nip, no_hp } = parsed.data

  // 3. Hanya admin_bidan yang bisa mendaftarkan user baru
  // (Registrasi publik hanya untuk kader; admin dibuat via invite)
  const supabase = await createClient()
  const { data: { user: currentUser } } = await supabase.auth.getUser()

  // Jika ada user yang login dan bukan admin, tolak pembuatan akun admin_bidan
  if (currentUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .single()

    if (role === 'admin_bidan' && profile?.role !== 'admin_bidan') {
      return { error: 'Hanya Admin/Bidan yang dapat membuat akun Admin/Bidan baru.' }
    }
  } else if (role === 'admin_bidan') {
    // Registrasi publik tidak boleh pilih role admin
    return { error: 'Registrasi publik hanya untuk Kader Posyandu.' }
  }

  // 4. Daftarkan user via Supabase Auth
  // Password di-hash oleh Supabase (bcrypt + salt secara internal)
  const adminClient = await createAdminClient()
  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Auto-konfirmasi untuk kemudahan dev
    user_metadata: {
      nama_lengkap,
      role,
      nip: nip || null,
      no_hp: no_hp || null,
    },
  })

  if (error) {
    if (error.message.includes('already registered')) {
      return { error: 'Email sudah terdaftar. Gunakan email lain.' }
    }
    return { error: 'Gagal mendaftar. Silakan coba lagi.' }
  }

  // 5. Update profil tambahan (nip, no_hp)
  if (data.user && (nip || no_hp)) {
    await adminClient
      .from('profiles')
      .update({ nip: nip || null, no_hp: no_hp || null })
      .eq('id', data.user.id)
  }

  // Jika registrasi oleh admin untuk user lain, kembali ke halaman users
  if (currentUser) {
    redirect('/dashboard/users')
  }

  // Registrasi mandiri → redirect ke login
  redirect('/auth/login?registered=true')
}
