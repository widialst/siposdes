'use server'
// app/(dashboard)/pasien/actions.ts
// Server Actions CRUD Pasien dengan sanitasi XSS + validasi Zod

import { createClient } from '@/lib/supabase/server'
import { pasienSchema } from '@/lib/validations/pasien'
import { sanitizeText, sanitizeLongText, sanitizeDate } from '@/lib/utils/sanitize'
import { generateNoRekamMedis } from '@/lib/utils/generateNomor'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export interface ActionResult {
  error?: string
  fieldErrors?: Record<string, string[]>
}

// ─── CREATE Pasien ─────────────────────────────────────────────────────────
export async function createPasienAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid. Silakan login kembali.' }

  // Validasi Zod
  const parsed = pasienSchema.safeParse({
    nama_lengkap:  formData.get('nama_lengkap'),
    nik:           formData.get('nik') || '',
    tanggal_lahir: formData.get('tanggal_lahir'),
    jenis_kelamin: formData.get('jenis_kelamin'),
    jenis_pasien:  formData.get('jenis_pasien'),
    nama_orangtua: formData.get('nama_orangtua') || '',
    alamat:        formData.get('alamat'),
    no_hp:         formData.get('no_hp') || '',
  })

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const d = parsed.data

  // Sanitasi XSS — strip HTML dari semua input teks
  const sanitized = {
    no_rekam_medis: generateNoRekamMedis(),
    nama_lengkap:   sanitizeText(d.nama_lengkap),
    nik:            d.nik ? sanitizeText(d.nik) : null,
    tanggal_lahir:  sanitizeDate(d.tanggal_lahir)!,
    jenis_kelamin:  d.jenis_kelamin,
    jenis_pasien:   d.jenis_pasien,
    nama_orangtua:  d.nama_orangtua ? sanitizeText(d.nama_orangtua) : null,
    alamat:         sanitizeLongText(d.alamat),
    no_hp:          d.no_hp ? sanitizeText(d.no_hp) : null,
    created_by:     user.id,
  }

  const { error } = await supabase.from('pasien').insert(sanitized)

  if (error) {
    if (error.code === '23505') return { error: 'NIK sudah terdaftar dalam sistem.' }
    return { error: 'Gagal menyimpan data pasien. Silakan coba lagi.' }
  }

  revalidatePath('/dashboard/pasien')
  redirect('/dashboard/pasien')
}

// ─── UPDATE Pasien ─────────────────────────────────────────────────────────
export async function updatePasienAction(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.' }

  // Verifikasi kepemilikan data (defense in depth selain RLS)
  const { data: existing } = await supabase
    .from('pasien').select('id, created_by').eq('id', id).single()
  if (!existing) return { error: 'Data pasien tidak ditemukan.' }

  // Ambil role
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  // IDOR Check: Kader hanya bisa edit pasien yang dia tambahkan
  if (profile?.role === 'kader' && existing.created_by !== user.id) {
    return { error: 'Akses ditolak. Anda hanya dapat mengedit data yang Anda input.' }
  }

  const parsed = pasienSchema.safeParse({
    nama_lengkap:  formData.get('nama_lengkap'),
    nik:           formData.get('nik') || '',
    tanggal_lahir: formData.get('tanggal_lahir'),
    jenis_kelamin: formData.get('jenis_kelamin'),
    jenis_pasien:  formData.get('jenis_pasien'),
    nama_orangtua: formData.get('nama_orangtua') || '',
    alamat:        formData.get('alamat'),
    no_hp:         formData.get('no_hp') || '',
  })

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const d = parsed.data
  const { error } = await supabase
    .from('pasien')
    .update({
      nama_lengkap:  sanitizeText(d.nama_lengkap),
      nik:           d.nik ? sanitizeText(d.nik) : null,
      tanggal_lahir: sanitizeDate(d.tanggal_lahir)!,
      jenis_kelamin: d.jenis_kelamin,
      jenis_pasien:  d.jenis_pasien,
      nama_orangtua: d.nama_orangtua ? sanitizeText(d.nama_orangtua) : null,
      alamat:        sanitizeLongText(d.alamat),
      no_hp:         d.no_hp ? sanitizeText(d.no_hp) : null,
      updated_by:    user.id,
    })
    .eq('id', id)

  if (error) return { error: 'Gagal memperbarui data pasien.' }

  revalidatePath('/dashboard/pasien')
  redirect('/dashboard/pasien')
}

// ─── DELETE Pasien (soft delete — hanya admin) ──────────────────────────────
export async function deletePasienAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.' }

  // Hanya admin_bidan yang boleh hapus
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  if (profile?.role !== 'admin_bidan') {
    return { error: 'Akses ditolak. Hanya Bidan/Admin yang dapat menghapus data.' }
  }

  // Soft delete
  const { error } = await supabase
    .from('pasien').update({ is_active: false, updated_by: user.id }).eq('id', id)

  if (error) return { error: 'Gagal menghapus data pasien.' }

  revalidatePath('/dashboard/pasien')
  return {}
}
