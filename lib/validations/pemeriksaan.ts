// lib/validations/pemeriksaan.ts
import { z } from 'zod'

const optionalPositiveDecimal = z
  .string()
  .optional()
  .transform(v => (v === '' || v === undefined ? null : parseFloat(v)))
  .pipe(z.number().positive('Nilai harus positif').max(999).nullable())

export const pemeriksaanSchema = z.object({
  pasien_id: z.string().uuid('ID pasien tidak valid'),
  tanggal_periksa: z
    .string()
    .min(1, 'Tanggal pemeriksaan wajib diisi')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  berat_badan: z
    .string()
    .optional()
    .transform(v => (v === '' || v === undefined ? null : parseFloat(v)))
    .pipe(z.number().positive().max(300).nullable()),
  tinggi_badan: z
    .string()
    .optional()
    .transform(v => (v === '' || v === undefined ? null : parseFloat(v)))
    .pipe(z.number().positive().max(300).nullable()),
  lingkar_kepala: z
    .string()
    .optional()
    .transform(v => (v === '' || v === undefined ? null : parseFloat(v)))
    .pipe(z.number().positive().max(100).nullable()),
  lingkar_lengan: z
    .string()
    .optional()
    .transform(v => (v === '' || v === undefined ? null : parseFloat(v)))
    .pipe(z.number().positive().max(100).nullable()),
  tekanan_darah: z
    .string()
    .max(10)
    .regex(/^(\d{2,3}\/\d{2,3})?$/, 'Format: 120/80')
    .optional()
    .or(z.literal('')),
  usia_kehamilan: z
    .string()
    .optional()
    .transform(v => (v === '' || v === undefined ? null : parseInt(v)))
    .pipe(z.number().int().min(1).max(42).nullable()),
  status_imunisasi: z.enum(['belum', 'sebagian', 'lengkap']).default('belum'),
  jenis_imunisasi: z
    .string()
    .max(100, 'Terlalu panjang')
    .optional()
    .or(z.literal('')),
  keluhan: z
    .string()
    .max(1000, 'Keluhan terlalu panjang')
    .optional()
    .or(z.literal('')),
  catatan_bidan: z
    .string()
    .max(2000, 'Catatan terlalu panjang')
    .optional()
    .or(z.literal('')),
})

export type PemeriksaanInput = z.infer<typeof pemeriksaanSchema>
