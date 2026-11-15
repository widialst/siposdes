// lib/validations/auth.ts
// Zod schema untuk validasi input Auth — mencegah SQL Injection & XSS

import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid')
    .max(100, 'Email terlalu panjang')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(1, 'Password wajib diisi')
    .max(128, 'Password terlalu panjang'),
})

export const registerSchema = z.object({
  nama_lengkap: z
    .string()
    .min(3, 'Nama minimal 3 karakter')
    .max(100, 'Nama maksimal 100 karakter')
    .regex(/^[a-zA-Z\s.'-]+$/, 'Nama hanya boleh huruf dan spasi')
    .trim(),
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid')
    .max(100, 'Email terlalu panjang')
    .toLowerCase()
    .trim(),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(128, 'Password terlalu panjang')
    .regex(/[A-Z]/, 'Password harus mengandung huruf kapital')
    .regex(/[a-z]/, 'Password harus mengandung huruf kecil')
    .regex(/[0-9]/, 'Password harus mengandung angka')
    .regex(/[^A-Za-z0-9]/, 'Password harus mengandung simbol (!, @, #, ...)'),
  confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  role: z.enum(['admin_bidan', 'kader'], {
    message: 'Role tidak valid',
  }),
  nip: z
    .string()
    .max(30, 'NIP terlalu panjang')
    .regex(/^[0-9]*$/, 'NIP hanya boleh angka')
    .optional()
    .or(z.literal('')),
  no_hp: z
    .string()
    .max(15, 'No HP terlalu panjang')
    .regex(/^[0-9+]*$/, 'No HP tidak valid')
    .optional()
    .or(z.literal('')),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password dan konfirmasi password tidak cocok',
  path: ['confirmPassword'],
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
  newPassword: z
    .string()
    .min(8, 'Password baru minimal 8 karakter')
    .max(128)
    .regex(/[A-Z]/, 'Password harus mengandung huruf kapital')
    .regex(/[a-z]/, 'Password harus mengandung huruf kecil')
    .regex(/[0-9]/, 'Password harus mengandung angka')
    .regex(/[^A-Za-z0-9]/, 'Password harus mengandung simbol'),
  confirmNewPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Password baru dan konfirmasi tidak cocok',
  path: ['confirmNewPassword'],
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
