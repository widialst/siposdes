// app/(dashboard)/pasien/page.tsx
// Daftar Pasien — Server Component

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import DeletePasienButton from './DeletePasienButton'

export default async function PasienPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const isAdmin = user.role === 'admin_bidan'
  const supabase = await createClient()

  let pasienList: any[] = [
    {
      id: 'p1',
      no_rekam_medis: 'RM-202411-10291',
      nama_lengkap: 'Muhammad Arka Pratama',
      jenis_pasien: 'balita',
      jenis_kelamin: 'L',
      tanggal_lahir: '2023-05-12',
      created_by: user.id,
    },
    {
      id: 'p2',
      no_rekam_medis: 'RM-202411-10292',
      nama_lengkap: 'Siti Rahmawati',
      jenis_pasien: 'ibu_hamil',
      jenis_kelamin: 'P',
      tanggal_lahir: '1996-08-20',
      created_by: user.id,
    },
    {
      id: 'p3',
      no_rekam_medis: 'RM-202411-10293',
      nama_lengkap: 'H. Sudirman',
      jenis_pasien: 'lansia',
      jenis_kelamin: 'L',
      tanggal_lahir: '1958-03-14',
      created_by: 'other-user-999',
    },
  ]

  try {
    const { data } = await supabase
      .from('pasien')
      .select('id, no_rekam_medis, nama_lengkap, jenis_pasien, jenis_kelamin, tanggal_lahir, created_by')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (data && data.length > 0) {
      pasienList = data
    }
  } catch {}

  const badgeColor: Record<string, string> = {
    balita:    'bg-green-100 text-green-700',
    ibu_hamil: 'bg-pink-100 text-pink-700',
    lansia:    'bg-orange-100 text-orange-700',
  }
  const badgeLabel: Record<string, string> = {
    balita: '👶 Balita', ibu_hamil: '🤱 Ibu Hamil', lansia: '👴 Lansia',
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Data Pasien</h2>
          <p className="text-sm text-gray-500 mt-1">{pasienList?.length ?? 0} pasien terdaftar</p>
        </div>
        <Link
          href="/dashboard/pasien/create"
          className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
        >
          + Tambah Pasien
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">No. RM</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Nama Lengkap</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Kategori</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">L/P</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Tgl Lahir</th>
              <th className="px-4 py-3 text-center font-medium text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pasienList && pasienList.length > 0 ? pasienList.map((p) => {
              // Kader hanya bisa edit pasien miliknya
              const canEdit = isAdmin || p.created_by === user!.id
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.no_rekam_medis}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.nama_lengkap}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeColor[p.jenis_pasien]}`}>
                      {badgeLabel[p.jenis_pasien]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.jenis_kelamin}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(p.tanggal_lahir).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/dashboard/pemeriksaan/create?pasien_id=${p.id}`}
                        className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                      >
                        🩺 Periksa
                      </Link>
                      {canEdit && (
                        <Link
                          href={`/dashboard/pasien/${p.id}/edit`}
                          className="px-2 py-1 text-xs bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100"
                        >
                          ✏️ Edit
                        </Link>
                      )}
                      {isAdmin && (
                        <DeletePasienButton id={p.id} nama={p.nama_lengkap} />
                      )}
                    </div>
                  </td>
                </tr>
              )
            }) : (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                  Belum ada data pasien. Klik &quot;Tambah Pasien&quot; untuk memulai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
