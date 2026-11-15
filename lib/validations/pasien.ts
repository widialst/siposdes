// lib/validations/pasien.ts
import { z } from 'zod'

export const pasienSchema = z.object({
  nama_lengkap: z
    .string()
    .min(3, 'Nama minimal 3 karakter')
    .max(100, 'Nama maksimal 100 karakter')
    .regex(/^[a-zA-Z\s.'-]+$/, 'Nama hanya boleh berisi huruf dan spasi')
    .trim(),
  nik: z
    .string()
    .length(16, 'NIK harus 16 digit')
    .regex(/^[0-9]+$/, 'NIK hanya boleh angka')
    .optional()
    .or(z.literal('')),
  tanggal_lahir: z
    .string()
    .min(1, 'Tanggal lahir wajib diisi')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  jenis_kelamin: z.enum(['L', 'P'], {
    message: 'Pilih jenis kelamin',
  }),
  jenis_pasien: z.enum(['balita', 'ibu_hamil', 'lansia'], {
    message: 'Pilih jenis pasien',
  }),
  nama_orangtua: z
    .string()
    .max(100, 'Nama maksimal 100 karakter')
    .optional()
    .or(z.literal('')),
  alamat: z
    .string()
    .min(5, 'Alamat minimal 5 karakter')
    .max(500, 'Alamat terlalu panjang')
    .trim(),
  no_hp: z
    .string()
    .max(15, 'No HP terlalu panjang')
    .regex(/^[0-9+]*$/, 'Format no HP tidak valid')
    .optional()
    .or(z.literal('')),
})

export type PasienInput = z.infer<typeof pasienSchema>
