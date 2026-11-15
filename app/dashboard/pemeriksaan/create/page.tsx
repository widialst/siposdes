'use client'
// app/(dashboard)/pemeriksaan/create/page.tsx
// Form tambah pemeriksaan — kader_id otomatis dari user login

import { useActionState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createPemeriksaanAction } from '../actions'
import type { ActionResult } from '../actions'
import Link from 'next/link'

const initialState: ActionResult = {}

export default function CreatePemeriksaanPage() {
  const [state, formAction, isPending] = useActionState(createPemeriksaanAction, initialState)
  const searchParams = useSearchParams()
  const pasienId = searchParams.get('pasien_id') ?? ''

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/pasien" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Input Pemeriksaan</h2>
          <p className="text-sm text-gray-500">Data pemeriksaan akan tercatat atas nama Anda</p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        {/* Hidden: pasien_id */}
        <input type="hidden" name="pasien_id" value={pasienId} />

        {/* Tanggal Periksa */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tanggal Pemeriksaan <span className="text-red-500">*</span>
          </label>
          <input name="tanggal_periksa" type="date" required
            defaultValue={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div className="border-t pt-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">📏 Data Antropometri</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'berat_badan', label: 'Berat Badan (kg)', placeholder: 'Contoh: 12.5' },
              { name: 'tinggi_badan', label: 'Tinggi Badan (cm)', placeholder: 'Contoh: 85.0' },
              { name: 'lingkar_kepala', label: 'Lingkar Kepala (cm)', placeholder: 'Untuk balita' },
              { name: 'lingkar_lengan', label: 'Lingkar Lengan (cm)', placeholder: 'LILA' },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                <input name={f.name} type="number" step="0.1" min="0" max="999"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder={f.placeholder} />
                {state.fieldErrors?.[f.name] && (
                  <p className="mt-1 text-xs text-red-600">{state.fieldErrors[f.name][0]}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tekanan Darah & Usia Kehamilan */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tekanan Darah</label>
            <input name="tekanan_darah" type="text" maxLength={10}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="120/80" />
            {state.fieldErrors?.tekanan_darah && (
              <p className="mt-1 text-xs text-red-600">{state.fieldErrors.tekanan_darah[0]}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usia Kehamilan (minggu)</label>
            <input name="usia_kehamilan" type="number" min="1" max="42"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Untuk ibu hamil" />
          </div>
        </div>

        {/* Imunisasi */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status Imunisasi</label>
            <select name="status_imunisasi" defaultValue="belum"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="belum">Belum</option>
              <option value="sebagian">Sebagian</option>
              <option value="lengkap">Lengkap</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Imunisasi</label>
            <input name="jenis_imunisasi" type="text" maxLength={100}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="BCG, Polio, DPT ..." />
          </div>
        </div>

        {/* Keluhan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Keluhan Pasien</label>
          <textarea name="keluhan" rows={3} maxLength={1000}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            placeholder="Keluhan yang disampaikan pasien..." />
        </div>

        {/* Catatan Bidan (hanya tampil di UI, divalidasi di server) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Catatan Bidan <span className="text-gray-400 text-xs">(hanya Bidan/Admin)</span>
          </label>
          <textarea name="catatan_bidan" rows={3} maxLength={2000}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            placeholder="Catatan diagnosis, tindakan, atau rujukan..." />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Menyimpan...' : '💾 Simpan Pemeriksaan'}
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
