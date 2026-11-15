'use client'
// app/(dashboard)/users/create/page.tsx
// Tambah pengguna baru oleh Admin — reuse registerAction

import { useActionState } from 'react'
import { registerAction } from '@/app/auth/register/actions'
import type { ActionResult } from '@/app/auth/register/actions'
import Link from 'next/link'

const initialState: ActionResult = {}

export default function CreateUserPage() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState)

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/users" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tambah Pengguna Baru</h2>
          <p className="text-sm text-gray-500">Buat akun untuk Bidan atau Kader Posyandu</p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap <span className="text-red-500">*</span></label>
          <input name="nama_lengkap" type="text" required maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.nama_lengkap ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.nama_lengkap && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.nama_lengkap[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
          <input name="email" type="email" required maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.email ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.email && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role <span className="text-red-500">*</span></label>
          <select name="role" required defaultValue="kader"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option value="kader">🌿 Kader Posyandu</option>
            <option value="admin_bidan">👑 Bidan / Admin</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NIP <span className="text-gray-400 text-xs">(opsional)</span></label>
            <input name="nip" type="text" maxLength={30}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Nomor Induk Pegawai" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. HP <span className="text-gray-400 text-xs">(opsional)</span></label>
            <input name="no_hp" type="tel" maxLength={15}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
          <input name="password" type="password" required maxLength={128}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.password ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Min 8 karakter, huruf besar, angka, simbol" />
          {state.fieldErrors?.password && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.password[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password <span className="text-red-500">*</span></label>
          <input name="confirmPassword" type="password" required maxLength={128}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.confirmPassword ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.confirmPassword && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.confirmPassword[0]}</p>}
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Membuat akun...' : '👤 Buat Akun'}
          </button>
          <Link href="/dashboard/users"
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition">
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
