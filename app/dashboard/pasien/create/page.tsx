'use client'
// app/(dashboard)/pasien/create/page.tsx
// Form tambah pasien baru

import { useActionState } from 'react'
import { createPasienAction } from '../actions'
import type { ActionResult } from '../actions'
import Link from 'next/link'

const initialState: ActionResult = {}

export default function CreatePasienPage() {
  const [state, formAction, isPending] = useActionState(createPasienAction, initialState)

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/pasien" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tambah Pasien Baru</h2>
          <p className="text-sm text-gray-500">Isi data dengan benar dan lengkap</p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        {/* Nama Lengkap */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input name="nama_lengkap" type="text" required maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.nama_lengkap ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Nama sesuai KTP" />
          {state.fieldErrors?.nama_lengkap && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.nama_lengkap[0]}</p>}
        </div>

        {/* NIK */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">NIK <span className="text-gray-400 text-xs">(opsional)</span></label>
          <input name="nik" type="text" maxLength={16}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="16 digit NIK" />
          {state.fieldErrors?.nik && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.nik[0]}</p>}
        </div>

        {/* Tanggal Lahir & Jenis Kelamin */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir <span className="text-red-500">*</span></label>
            <input name="tanggal_lahir" type="date" required
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.tanggal_lahir ? 'border-red-400' : 'border-gray-300'}`} />
            {state.fieldErrors?.tanggal_lahir && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.tanggal_lahir[0]}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin <span className="text-red-500">*</span></label>
            <select name="jenis_kelamin" required defaultValue=""
              className={`w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.jenis_kelamin ? 'border-red-400' : 'border-gray-300'}`}>
              <option value="" disabled>Pilih...</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
        </div>

        {/* Jenis Pasien */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Pasien <span className="text-red-500">*</span></label>
          <select name="jenis_pasien" required defaultValue=""
            className={`w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.jenis_pasien ? 'border-red-400' : 'border-gray-300'}`}>
            <option value="" disabled>Pilih kategori...</option>
            <option value="balita">👶 Balita (0-5 tahun)</option>
            <option value="ibu_hamil">🤱 Ibu Hamil</option>
            <option value="lansia">👴 Lansia (60+ tahun)</option>
          </select>
        </div>

        {/* Nama Orang Tua */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Orang Tua <span className="text-gray-400 text-xs">(untuk balita)</span></label>
          <input name="nama_orangtua" type="text" maxLength={100}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Nama ayah/ibu" />
        </div>

        {/* Alamat */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap <span className="text-red-500">*</span></label>
          <textarea name="alamat" required rows={3} maxLength={500}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${state.fieldErrors?.alamat ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Jl. ... RT/RW ... Desa/Kelurahan ..." />
          {state.fieldErrors?.alamat && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.alamat[0]}</p>}
        </div>

        {/* No HP */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">No. HP <span className="text-gray-400 text-xs">(opsional)</span></label>
          <input name="no_hp" type="tel" maxLength={15}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="08xxxxxxxxxx" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Menyimpan...' : '💾 Simpan Pasien'}
          </button>
          <Link href="/dashboard/pasien"
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition">
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
