'use server'
// app/(dashboard)/jadwal/actions.ts
// CRUD Jadwal — hanya admin_bidan yang bisa buat/edit/hapus

import { createClient } from '@/lib/supabase/server'
import { jadwalSchema } from '@/lib/validations/jadwal'
import { sanitizeText, sanitizeLongText, sanitizeDate } from '@/lib/utils/sanitize'
import { writeAuditLog } from '@/lib/utils/auditLog'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export interface ActionResult {
  error?: string
  fieldErrors?: Record<string, string[]>
}

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.', user: null, supabase }

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  if (profile?.role !== 'admin_bidan') {
    await writeAuditLog({
      userId: user.id, action: 'ACCESS_DENIED',
      tableName: 'jadwal_posyandu',
      metadata: { reason: 'Role bukan admin_bidan' },
    })
    return { error: 'Akses ditolak. Hanya Bidan/Admin.', user: null, supabase }
  }
  return { error: null, user, supabase }
}

// ─── CREATE ───────────────────────────────────────────────────────────────
export async function createJadwalAction(
  _prev: ActionResult, formData: FormData
): Promise<ActionResult> {
  const { error, user, supabase } = await requireAdmin()
  if (error || !user) return { error: error! }

  const parsed = jadwalSchema.safeParse({
    judul:          formData.get('judul'),
    tanggal:        formData.get('tanggal'),
    waktu_mulai:    formData.get('waktu_mulai'),
    waktu_selesai:  formData.get('waktu_selesai') || '',
    lokasi:         formData.get('lokasi'),
    deskripsi:      formData.get('deskripsi') || '',
  })

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const d = parsed.data
  const { data: inserted, error: dbErr } = await supabase.from('jadwal_posyandu').insert({
    judul:          sanitizeText(d.judul),
    tanggal:        sanitizeDate(d.tanggal)!,
    waktu_mulai:    d.waktu_mulai,
    waktu_selesai:  d.waktu_selesai || null,
    lokasi:         sanitizeText(d.lokasi),
    deskripsi:      d.deskripsi ? sanitizeLongText(d.deskripsi) : null,
    created_by:     user.id,
  }).select('id').single()

  if (dbErr) return { error: 'Gagal menyimpan jadwal.' }

  await writeAuditLog({
    userId: user.id, action: 'CREATE_JADWAL',
    tableName: 'jadwal_posyandu', recordId: inserted?.id,
    metadata: { judul: d.judul, tanggal: d.tanggal },
  })

  revalidatePath('/dashboard/jadwal')
  redirect('/dashboard/jadwal')
}

// ─── DELETE ───────────────────────────────────────────────────────────────
export async function deleteJadwalAction(id: string): Promise<ActionResult> {
  const { error, user, supabase } = await requireAdmin()
  if (error || !user) return { error: error! }

  const { error: dbErr } = await supabase.from('jadwal_posyandu').delete().eq('id', id)
  if (dbErr) return { error: 'Gagal menghapus jadwal.' }

  await writeAuditLog({
    userId: user.id, action: 'DELETE_JADWAL',
    tableName: 'jadwal_posyandu', recordId: id,
  })

  revalidatePath('/dashboard/jadwal')
  return {}
}
