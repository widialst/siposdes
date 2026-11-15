'use client'
// app/(dashboard)/pemeriksaan/[id]/edit/EditPemeriksaanForm.tsx
import { useActionState } from 'react'
import { updatePemeriksaanAction } from '../../actions'
import type { ActionResult } from '../../actions'
import Link from 'next/link'
import type { Pemeriksaan } from '@/types/database'

const initialState: ActionResult = {}

export default function EditPemeriksaanForm({
  pemeriksaan, isAdmin,
}: { pemeriksaan: Pemeriksaan; isAdmin: boolean }) {
  const boundAction = updatePemeriksaanAction.bind(null, pemeriksaan.id)
  const [state, formAction, isPending] = useActionState(boundAction, initialState)

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/pemeriksaan" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Edit Pemeriksaan</h2>
          <p className="text-sm text-gray-500">
            {new Date(pemeriksaan.tanggal_periksa).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">⚠️ {state.error}</div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <input type="hidden" name="pasien_id" value={pemeriksaan.pasien_id} />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Pemeriksaan</label>
          <input name="tanggal_periksa" type="date" required defaultValue={pemeriksaan.tanggal_periksa}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { name: 'berat_badan', label: 'Berat Badan (kg)', val: pemeriksaan.berat_badan },
            { name: 'tinggi_badan', label: 'Tinggi Badan (cm)', val: pemeriksaan.tinggi_badan },
            { name: 'lingkar_kepala', label: 'Lingkar Kepala (cm)', val: pemeriksaan.lingkar_kepala },
            { name: 'lingkar_lengan', label: 'Lingkar Lengan (cm)', val: pemeriksaan.lingkar_lengan },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input name={f.name} type="number" step="0.1" min="0" defaultValue={f.val ?? ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tekanan Darah</label>
            <input name="tekanan_darah" type="text" maxLength={10} defaultValue={pemeriksaan.tekanan_darah ?? ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="120/80" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usia Kehamilan (minggu)</label>
            <input name="usia_kehamilan" type="number" min="1" max="42" defaultValue={pemeriksaan.usia_kehamilan ?? ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status Imunisasi</label>
            <select name="status_imunisasi" defaultValue={pemeriksaan.status_imunisasi}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="belum">Belum</option>
              <option value="sebagian">Sebagian</option>
              <option value="lengkap">Lengkap</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Imunisasi</label>
            <input name="jenis_imunisasi" type="text" maxLength={100} defaultValue={pemeriksaan.jenis_imunisasi ?? ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Keluhan Pasien</label>
          <textarea name="keluhan" rows={3} maxLength={1000} defaultValue={pemeriksaan.keluhan ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
        </div>

        {/* Khusus Bidan: catatan + verifikasi */}
        {isAdmin && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catatan Bidan <span className="text-xs text-emerald-600">(👑 Khusus Bidan/Admin)</span>
              </label>
              <textarea name="catatan_bidan" rows={3} maxLength={2000} defaultValue={pemeriksaan.catatan_bidan ?? ''}
                className="w-full px-3 py-2 border border-emerald-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
            </div>
            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
              <input type="checkbox" name="is_verified" value="true" id="is_verified"
                defaultChecked={pemeriksaan.is_verified}
                className="w-4 h-4 text-emerald-600 rounded" />
              <label htmlFor="is_verified" className="text-sm font-medium text-gray-700">
                ✓ Tandai sebagai sudah diverifikasi Bidan
              </label>
            </div>
          </>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Menyimpan...' : '💾 Simpan Perubahan'}
          </button>
          <Link href="/dashboard/pemeriksaan"
            className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition">
            Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
