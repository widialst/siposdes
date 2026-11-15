'use client'
// app/(auth)/register/page.tsx
// Halaman Register dengan validasi Zod & feedback error per field

import { useActionState } from 'react'
import Link from 'next/link'
import { registerAction } from './actions'
import type { ActionResult } from './actions'

const initialState: ActionResult = {}

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState)

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Daftar Akun Baru</h2>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {/* Nama Lengkap */}
        <div>
          <label htmlFor="nama_lengkap" className="block text-sm font-medium text-gray-700 mb-1">
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input
            id="nama_lengkap"
            name="nama_lengkap"
            type="text"
            required
            maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              state.fieldErrors?.nama_lengkap ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="Nama sesuai KTP"
          />
          {state.fieldErrors?.nama_lengkap && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.nama_lengkap[0]}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              state.fieldErrors?.email ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="nama@email.com"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        {/* Role */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
            Role <span className="text-red-500">*</span>
          </label>
          <select
            id="role"
            name="role"
            required
            defaultValue="kader"
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white ${
              state.fieldErrors?.role ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
          >
            <option value="kader">Kader Posyandu</option>
            <option value="admin_bidan">Bidan / Admin</option>
          </select>
          {state.fieldErrors?.role && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.role[0]}</p>
          )}
        </div>

        {/* NIP (opsional untuk bidan) */}
        <div>
          <label htmlFor="nip" className="block text-sm font-medium text-gray-700 mb-1">
            NIP <span className="text-gray-400 text-xs">(opsional, untuk Bidan)</span>
          </label>
          <input
            id="nip"
            name="nip"
            type="text"
            maxLength={30}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Nomor Induk Pegawai"
          />
        </div>

        {/* No HP */}
        <div>
          <label htmlFor="no_hp" className="block text-sm font-medium text-gray-700 mb-1">
            No. HP <span className="text-gray-400 text-xs">(opsional)</span>
          </label>
          <input
            id="no_hp"
            name="no_hp"
            type="tel"
            maxLength={15}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="08xxxxxxxxxx"
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password <span className="text-red-500">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            maxLength={128}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              state.fieldErrors?.password ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="Min 8 karakter, huruf besar, angka, simbol"
          />
          {state.fieldErrors?.password && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        {/* Konfirmasi Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Konfirmasi Password <span className="text-red-500">*</span>
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            maxLength={128}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              state.fieldErrors?.confirmPassword ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="Ulangi password"
          />
          {state.fieldErrors?.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.confirmPassword[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          {isPending ? 'Mendaftarkan...' : 'Daftar Sekarang'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-500">
        Sudah punya akun?{' '}
        <Link href="/auth/login" className="text-emerald-600 hover:text-emerald-700 font-medium">
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
