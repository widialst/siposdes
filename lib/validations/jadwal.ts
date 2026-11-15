// lib/validations/jadwal.ts
import { z } from 'zod'

export const jadwalSchema = z.object({
  judul: z
    .string()
    .min(5, 'Judul minimal 5 karakter')
    .max(150, 'Judul maksimal 150 karakter')
    .trim(),
  tanggal: z
    .string()
    .min(1, 'Tanggal wajib diisi')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  waktu_mulai: z
    .string()
    .min(1, 'Waktu mulai wajib diisi')
    .regex(/^\d{2}:\d{2}$/, 'Format waktu tidak valid (HH:MM)'),
  waktu_selesai: z
    .string()
    .regex(/^(\d{2}:\d{2})?$/, 'Format waktu tidak valid')
    .optional()
    .or(z.literal('')),
  lokasi: z
    .string()
    .min(3, 'Lokasi minimal 3 karakter')
    .max(200, 'Lokasi terlalu panjang')
    .trim(),
  deskripsi: z
    .string()
    .max(1000, 'Deskripsi terlalu panjang')
    .optional()
    .or(z.literal('')),
})

export type JadwalInput = z.infer<typeof jadwalSchema>
