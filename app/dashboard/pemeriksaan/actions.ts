'use server'
// app/(dashboard)/pemeriksaan/actions.ts
// IDOR Protection: Kader hanya bisa edit pemeriksaan milik sendiri
// Proteksi berlapis: RLS (database) + Server Action (application)

import { createClient } from '@/lib/supabase/server'
import { pemeriksaanSchema } from '@/lib/validations/pemeriksaan'
import { sanitizeText, sanitizeLongText, sanitizeDate, sanitizeTekananDarah } from '@/lib/utils/sanitize'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export interface ActionResult {
  error?: string
  fieldErrors?: Record<string, string[]>
}

// ─── CREATE Pemeriksaan ────────────────────────────────────────────────────
export async function createPemeriksaanAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid. Silakan login kembali.' }

  // Validasi Zod
  const parsed = pemeriksaanSchema.safeParse({
    pasien_id:        formData.get('pasien_id'),
    tanggal_periksa:  formData.get('tanggal_periksa'),
    berat_badan:      formData.get('berat_badan') || '',
    tinggi_badan:     formData.get('tinggi_badan') || '',
    lingkar_kepala:   formData.get('lingkar_kepala') || '',
    lingkar_lengan:   formData.get('lingkar_lengan') || '',
    tekanan_darah:    formData.get('tekanan_darah') || '',
    usia_kehamilan:   formData.get('usia_kehamilan') || '',
    status_imunisasi: formData.get('status_imunisasi') || 'belum',
    jenis_imunisasi:  formData.get('jenis_imunisasi') || '',
    keluhan:          formData.get('keluhan') || '',
    catatan_bidan:    formData.get('catatan_bidan') || '',
  })

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const d = parsed.data

  // Ambil role user
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  // Sanitasi semua input teks
  const payload: Record<string, unknown> = {
    pasien_id:        d.pasien_id,
    tanggal_periksa:  sanitizeDate(d.tanggal_periksa)!,
    berat_badan:      d.berat_badan,
    tinggi_badan:     d.tinggi_badan,
    lingkar_kepala:   d.lingkar_kepala,
    lingkar_lengan:   d.lingkar_lengan,
    tekanan_darah:    sanitizeTekananDarah(d.tekanan_darah ?? ''),
    usia_kehamilan:   d.usia_kehamilan,
    status_imunisasi: d.status_imunisasi,
    jenis_imunisasi:  d.jenis_imunisasi ? sanitizeText(d.jenis_imunisasi) : null,
    keluhan:          d.keluhan ? sanitizeLongText(d.keluhan) : null,
    kader_id:         user.id,  // Selalu diisi dengan user yang login
  }

  // Catatan bidan hanya bisa diisi oleh admin_bidan
  if (profile?.role === 'admin_bidan' && d.catatan_bidan) {
    payload.catatan_bidan = sanitizeLongText(d.catatan_bidan)
    payload.bidan_id = user.id
  }

  const { error } = await supabase.from('pemeriksaan').insert(payload)

  if (error) return { error: 'Gagal menyimpan data pemeriksaan. Silakan coba lagi.' }

  revalidatePath('/dashboard/pemeriksaan')
  redirect('/dashboard/pemeriksaan')
}

// ─── UPDATE Pemeriksaan ────────────────────────────────────────────────────
export async function updatePemeriksaanAction(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.' }

  // !! IDOR CHECK BERLAPIS (Application Layer) !!
  // Ambil data pemeriksaan yang akan diedit
  const { data: existing } = await supabase
    .from('pemeriksaan')
    .select('id, kader_id')
    .eq('id', id)
    .single()

  if (!existing) return { error: 'Data pemeriksaan tidak ditemukan.' }

  // Ambil role user yang sedang login
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  // IDOR Protection: Kader HANYA boleh edit pemeriksaan yang dia input sendiri
  if (profile?.role === 'kader' && existing.kader_id !== user.id) {
    return {
      error: 'Akses ditolak. Anda hanya dapat mengedit pemeriksaan yang Anda input sendiri.',
    }
  }
  // admin_bidan boleh edit semua → tidak ada pembatasan

  const parsed = pemeriksaanSchema.safeParse({
    pasien_id:        formData.get('pasien_id'),
    tanggal_periksa:  formData.get('tanggal_periksa'),
    berat_badan:      formData.get('berat_badan') || '',
    tinggi_badan:     formData.get('tinggi_badan') || '',
    lingkar_kepala:   formData.get('lingkar_kepala') || '',
    lingkar_lengan:   formData.get('lingkar_lengan') || '',
    tekanan_darah:    formData.get('tekanan_darah') || '',
    usia_kehamilan:   formData.get('usia_kehamilan') || '',
    status_imunisasi: formData.get('status_imunisasi') || 'belum',
    jenis_imunisasi:  formData.get('jenis_imunisasi') || '',
    keluhan:          formData.get('keluhan') || '',
    catatan_bidan:    formData.get('catatan_bidan') || '',
  })

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const d = parsed.data
  const updatePayload: Record<string, unknown> = {
    tanggal_periksa:  sanitizeDate(d.tanggal_periksa)!,
    berat_badan:      d.berat_badan,
    tinggi_badan:     d.tinggi_badan,
    lingkar_kepala:   d.lingkar_kepala,
    lingkar_lengan:   d.lingkar_lengan,
    tekanan_darah:    sanitizeTekananDarah(d.tekanan_darah ?? ''),
    usia_kehamilan:   d.usia_kehamilan,
    status_imunisasi: d.status_imunisasi,
    jenis_imunisasi:  d.jenis_imunisasi ? sanitizeText(d.jenis_imunisasi) : null,
    keluhan:          d.keluhan ? sanitizeLongText(d.keluhan) : null,
  }

  // Hanya bidan yang bisa update catatan_bidan dan is_verified
  if (profile?.role === 'admin_bidan') {
    updatePayload.catatan_bidan = d.catatan_bidan ? sanitizeLongText(d.catatan_bidan) : null
    updatePayload.bidan_id = user.id
    updatePayload.is_verified = formData.get('is_verified') === 'true'
  }

  const { error } = await supabase.from('pemeriksaan').update(updatePayload).eq('id', id)

  if (error) return { error: 'Gagal memperbarui data pemeriksaan.' }

  revalidatePath('/dashboard/pemeriksaan')
  redirect('/dashboard/pemeriksaan')
}

// ─── DELETE Pemeriksaan ────────────────────────────────────────────────────
export async function deletePemeriksaanAction(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.' }

  // Hanya admin_bidan yang boleh hapus
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  if (profile?.role !== 'admin_bidan') {
    return { error: 'Akses ditolak. Hanya Bidan/Admin yang dapat menghapus data pemeriksaan.' }
  }

  const { error } = await supabase.from('pemeriksaan').delete().eq('id', id)

  if (error) return { error: 'Gagal menghapus data pemeriksaan.' }

  revalidatePath('/dashboard/pemeriksaan')
  return {}
}
