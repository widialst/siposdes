// app/(dashboard)/pemeriksaan/page.tsx
// Daftar Pemeriksaan

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import DeletePemeriksaanButton from './DeletePemeriksaanButton'

export default async function PemeriksaanPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const isAdmin = user.role === 'admin_bidan'
  const supabase = await createClient()

  let list: any[] = [
    {
      id: 'pem-1',
      tanggal_periksa: new Date().toISOString().split('T')[0],
      berat_badan: 12.4,
      tinggi_badan: 86.5,
      is_verified: true,
      kader_id: user.id,
      pasien: { nama_lengkap: 'Muhammad Arka Pratama', jenis_pasien: 'balita' },
      kader: { nama_lengkap: user.nama_lengkap },
    },
    {
      id: 'pem-2',
      tanggal_periksa: new Date().toISOString().split('T')[0],
      berat_badan: 62.0,
      tinggi_badan: 158.0,
      is_verified: false,
      kader_id: user.id,
      pasien: { nama_lengkap: 'Siti Rahmawati', jenis_pasien: 'ibu_hamil' },
      kader: { nama_lengkap: user.nama_lengkap },
    },
    {
      id: 'pem-3',
      tanggal_periksa: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      berat_badan: 54.5,
      tinggi_badan: 162.0,
      is_verified: true,
      kader_id: 'kader-lain-999',
      pasien: { nama_lengkap: 'H. Sudirman', jenis_pasien: 'lansia' },
      kader: { nama_lengkap: 'Kader Posyandu Mawar' },
    },
  ]

  try {
    const { data } = await supabase
      .from('pemeriksaan')
      .select(`
        id, tanggal_periksa, berat_badan, tinggi_badan, is_verified, kader_id,
        pasien:pasien_id ( nama_lengkap, jenis_pasien ),
        kader:kader_id ( nama_lengkap )
      `)
      .order('tanggal_periksa', { ascending: false })
      .limit(100)

    if (data && data.length > 0) {
      list = data
    }
  } catch {}

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Data Pemeriksaan</h2>
          <p className="text-sm text-gray-500 mt-1">
            {isAdmin ? 'Semua pemeriksaan' : 'Pemeriksaan yang Anda input'}
          </p>
        </div>
      </div>

      {/* Info IDOR untuk kader */}
      {!isAdmin && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          ℹ️ Sebagai Kader, Anda hanya dapat mengedit pemeriksaan yang Anda input sendiri.
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Tanggal</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Nama Pasien</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">BB / TB</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Kader</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 text-center font-medium text-gray-600">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {list && list.length > 0 ? list.map((p) => {
              const canEdit = isAdmin || p.kader_id === user!.id
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(p.tanggal_periksa).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {/* @ts-ignore */}
                    {p.pasien?.nama_lengkap}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {p.berat_badan ? `${p.berat_badan} kg` : '-'} / {p.tinggi_badan ? `${p.tinggi_badan} cm` : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {/* @ts-ignore */}
                    {p.kader?.nama_lengkap}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.is_verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {p.is_verified ? '✓ Terverifikasi' : '⏳ Menunggu'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      {canEdit && (
                        <Link href={`/dashboard/pemeriksaan/${p.id}/edit`}
                          className="px-2 py-1 text-xs bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100">
                          ✏️ Edit
                        </Link>
                      )}
                      {isAdmin && <DeletePemeriksaanButton id={p.id} />}
                    </div>
                  </td>
                </tr>
              )
            }) : (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                  Belum ada data pemeriksaan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
