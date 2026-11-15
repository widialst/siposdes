'use client'
// app/(dashboard)/pasien/[id]/edit/EditPasienForm.tsx
import { useActionState } from 'react'
import { updatePasienAction } from '../../actions'
import type { ActionResult } from '../../actions'
import Link from 'next/link'
import type { Pasien } from '@/types/database'

const initialState: ActionResult = {}

export default function EditPasienForm({ pasien }: { pasien: Pasien }) {
  const boundAction = updatePasienAction.bind(null, pasien.id)
  const [state, formAction, isPending] = useActionState(boundAction, initialState)

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard/pasien" className="text-gray-400 hover:text-gray-600">← Kembali</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Edit Data Pasien</h2>
          <p className="text-sm text-gray-500">No. RM: {pasien.no_rekam_medis}</p>
        </div>
      </div>

      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">⚠️ {state.error}</div>
      )}

      <form action={formAction} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap <span className="text-red-500">*</span></label>
          <input name="nama_lengkap" type="text" required maxLength={100} defaultValue={pasien.nama_lengkap}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${state.fieldErrors?.nama_lengkap ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.nama_lengkap && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.nama_lengkap[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">NIK</label>
          <input name="nik" type="text" maxLength={16} defaultValue={pasien.nik ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir <span className="text-red-500">*</span></label>
            <input name="tanggal_lahir" type="date" required defaultValue={pasien.tanggal_lahir}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin <span className="text-red-500">*</span></label>
            <select name="jenis_kelamin" required defaultValue={pasien.jenis_kelamin}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Pasien <span className="text-red-500">*</span></label>
          <select name="jenis_pasien" required defaultValue={pasien.jenis_pasien}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option value="balita">👶 Balita</option>
            <option value="ibu_hamil">🤱 Ibu Hamil</option>
            <option value="lansia">👴 Lansia</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Orang Tua</label>
          <input name="nama_orangtua" type="text" maxLength={100} defaultValue={pasien.nama_orangtua ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap <span className="text-red-500">*</span></label>
          <textarea name="alamat" required rows={3} maxLength={500} defaultValue={pasien.alamat}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${state.fieldErrors?.alamat ? 'border-red-400' : 'border-gray-300'}`} />
          {state.fieldErrors?.alamat && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.alamat[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">No. HP</label>
          <input name="no_hp" type="tel" maxLength={15} defaultValue={pasien.no_hp ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isPending}
            className="px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition">
            {isPending ? 'Menyimpan...' : '💾 Simpan Perubahan'}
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
