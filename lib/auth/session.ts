// lib/auth/session.ts
// Helper untuk mengelola sesi pengguna baik melalui Supabase Auth maupun Dev Demo Mode

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types/database'

export interface AppUser {
  id: string
  email: string
  role: UserRole
  nama_lengkap: string
  nip?: string | null
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const cookieStore = await cookies()
  const demoRole = cookieStore.get('siposdes_role')?.value as UserRole | undefined

  if (demoRole === 'admin_bidan') {
    return {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'admin@siposdes.local',
      role: 'admin_bidan',
      nama_lengkap: 'Bidan Desa Seroja, S.Tr.Keb',
      nip: '198804152011012003',
    }
  }

  if (demoRole === 'kader') {
    return {
      id: '00000000-0000-0000-0000-000000000002',
      email: 'kader@siposdes.local',
      role: 'kader',
      nama_lengkap: 'Kader Posyandu Seroja',
      nip: null,
    }
  }

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
      .from('profiles')
      .select('nama_lengkap, role, nip')
      .eq('id', user.id)
      .single()

    return {
      id: user.id,
      email: user.email || '',
      role: (profile?.role as UserRole) || 'kader',
      nama_lengkap: profile?.nama_lengkap || user.email || 'Pengguna',
      nip: profile?.nip || null,
    }
  } catch {
    return null
  }
}
