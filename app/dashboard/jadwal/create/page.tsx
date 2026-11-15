'use client'
// app/(dashboard)/jadwal/create/page.tsx
import { useActionState } from 'react'
import { createJadwalAction } from '../actions'
import type { ActionResult } from '../actions'
import Link from 'next/link'

const initialState: ActionResult = {}

export default function CreateJadwalPage() {
  const [state, formAction, isPending] = useActionState(createJadwalAction, initialState)

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/jadwal" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tambah Jadwal Posyandu</h2>
          <p className="text-sm text-gray-500">Hanya Bidan/Admin yang dapat mengelola jadwal</p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        {/* Judul */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Judul Kegiatan <span className="text-red-500">*</span>
          </label>
          <input name="judul" type="text" required maxLength={150}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.judul ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Posyandu Rutin Bulan November 2024" />
          {state.fieldErrors?.judul && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.judul[0]}</p>}
        </div>

        {/* Tanggal */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tanggal <span className="text-red-500">*</span>
          </label>
          <input name="tanggal" type="date" required
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.tanggal ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.tanggal && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.tanggal[0]}</p>}
        </div>

        {/* Waktu */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Waktu Mulai <span className="text-red-500">*</span>
            </label>
            <input name="waktu_mulai" type="time" required
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.waktu_mulai ? 'border-red-400' : 'border-gray-300'}`} />
            {state.fieldErrors?.waktu_mulai && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.waktu_mulai[0]}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Waktu Selesai <span className="text-gray-400 text-xs">(opsional)</span>
            </label>
            <input name="waktu_selesai" type="time"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        {/* Lokasi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lokasi <span className="text-red-500">*</span>
          </label>
          <input name="lokasi" type="text" required maxLength={200}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.lokasi ? 'border-red-400' : 'border-gray-300'}`}
            placeholder="Balai Desa Seroja, RT 05/RW 02" />
          {state.fieldErrors?.lokasi && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.lokasi[0]}</p>}
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Deskripsi <span className="text-gray-400 text-xs">(opsional)</span>
          </label>
          <textarea name="deskripsi" rows={3} maxLength={1000}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            placeholder="Agenda kegiatan, persiapan yang diperlukan, dll..." />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Menyimpan...' : '💾 Simpan Jadwal'}
          </button>
          <Link href="/dashboard/jadwal"
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition">
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
