// lib/utils/auditLog.ts
// Utility untuk mencatat semua aksi penting ke tabel audit_log
// Menggunakan service role key (bypass RLS) agar audit tidak bisa dihapus oleh user biasa

import { createAdminClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'LOGIN_FAILED'
  | 'REGISTER'
  | 'CREATE_PASIEN'
  | 'UPDATE_PASIEN'
  | 'DELETE_PASIEN'
  | 'CREATE_PEMERIKSAAN'
  | 'UPDATE_PEMERIKSAAN'
  | 'DELETE_PEMERIKSAAN'
  | 'CREATE_JADWAL'
  | 'UPDATE_JADWAL'
  | 'DELETE_JADWAL'
  | 'UPDATE_USER_ROLE'
  | 'TOGGLE_USER_STATUS'
  | 'IDOR_ATTEMPT'      // Percobaan akses tidak sah
  | 'ACCESS_DENIED'

interface AuditPayload {
  userId?: string | null
  action: AuditAction
  tableName?: string
  recordId?: string
  metadata?: Record<string, unknown>
}

export async function writeAuditLog(payload: AuditPayload): Promise<void> {
  try {
    const headersList = await headers()
    const ip =
      headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      headersList.get('x-real-ip') ||
      'unknown'
    const userAgent = headersList.get('user-agent') || 'unknown'

    const supabaseAdmin = await createAdminClient()

    await supabaseAdmin.from('audit_log').insert({
      user_id:    payload.userId ?? null,
      action:     payload.action,
      table_name: payload.tableName ?? null,
      record_id:  payload.recordId ?? null,
      ip_address: ip,
      user_agent: userAgent.slice(0, 500), // Batasi panjang
      metadata:   payload.metadata ?? null,
    })
  } catch (err) {
    // Jangan crash aplikasi jika audit log gagal — log ke console saja
    console.error('[AuditLog] Failed to write audit log:', err)
  }
}
