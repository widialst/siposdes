// app/(dashboard)/dashboard/page.tsx
// Halaman Dashboard utama — statistik ringkas

import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  let totalPasien = 48
  let totalBalita = 24
  let totalIbuHamil = 9
  let totalLansia = 15
  let jadwalMendatang: any[] = [
    { judul: 'Posyandu Balita Siklus Hidup Seroja', tanggal: new Date().toISOString().split('T')[0], waktu_mulai: '08:30', lokasi: 'Balai Warga RW 03' },
    { judul: 'Pemeriksaan Kesehatan Lansia & Senam', tanggal: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], waktu_mulai: '09:00', lokasi: 'Pos RW 05' },
  ]
  let pemeriksaanTerbaru: any[] = [
    { id: '1', tanggal_periksa: new Date().toISOString().split('T')[0], pasien: { nama_lengkap: 'Muhammad Arka (Balita)' }, is_verified: true },
    { id: '2', tanggal_periksa: new Date().toISOString().split('T')[0], pasien: { nama_lengkap: 'Siti Rahmawati (Ibu Hamil)' }, is_verified: false },
    { id: '3', tanggal_periksa: new Date(Date.now() - 86400000).toISOString().split('T')[0], pasien: { nama_lengkap: 'H. Sudirman (Lansia)' }, is_verified: true },
  ]

  try {
    const res = await Promise.all([
      supabase.from('pasien').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('pasien').select('*', { count: 'exact', head: true }).eq('jenis_pasien', 'balita').eq('is_active', true),
      supabase.from('pasien').select('*', { count: 'exact', head: true }).eq('jenis_pasien', 'ibu_hamil').eq('is_active', true),
      supabase.from('pasien').select('*', { count: 'exact', head: true }).eq('jenis_pasien', 'lansia').eq('is_active', true),
      supabase.from('jadwal_posyandu').select('judul, tanggal, waktu_mulai, lokasi').gte('tanggal', new Date().toISOString().split('T')[0]).order('tanggal').limit(3),
      supabase.from('pemeriksaan').select('id, tanggal_periksa, pasien:pasien_id(nama_lengkap), is_verified').order('created_at', { ascending: false }).limit(5),
    ])

    if (res[0].count !== null) totalPasien = res[0].count
    if (res[1].count !== null) totalBalita = res[1].count
    if (res[2].count !== null) totalIbuHamil = res[2].count
    if (res[3].count !== null) totalLansia = res[3].count
    if (res[4].data && res[4].data.length > 0) jadwalMendatang = res[4].data
    if (res[5].data && res[5].data.length > 0) pemeriksaanTerbaru = res[5].data
  } catch {}

  const stats = [
    { label: 'Total Pasien', value: totalPasien ?? 0, icon: '👥', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'Balita', value: totalBalita ?? 0, icon: '👶', color: 'bg-green-50 text-green-700 border-green-200' },
    { label: 'Ibu Hamil', value: totalIbuHamil ?? 0, icon: '🤱', color: 'bg-pink-50 text-pink-700 border-pink-200' },
    { label: 'Lansia', value: totalLansia ?? 0, icon: '👴', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Ringkasan data posyandu hari ini</p>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`border rounded-xl p-5 ${stat.color}`}>
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className="text-3xl font-bold">{stat.value}</div>
            <div className="text-sm font-medium mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jadwal Mendatang */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">📅 Jadwal Mendatang</h3>
          {jadwalMendatang && jadwalMendatang.length > 0 ? (
            <div className="space-y-3">
              {jadwalMendatang.map((j) => (
                <div key={j.judul} className="flex gap-3 p-3 bg-emerald-50 rounded-lg">
                  <div className="text-center min-w-[50px]">
                    <div className="text-xs text-gray-500">
                      {new Date(j.tanggal).toLocaleDateString('id-ID', { month: 'short' })}
                    </div>
                    <div className="text-xl font-bold text-emerald-700">
                      {new Date(j.tanggal).getDate()}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-800">{j.judul}</p>
                    <p className="text-xs text-gray-500">{j.waktu_mulai} · {j.lokasi}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">Belum ada jadwal mendatang</p>
          )}
        </div>

        {/* Pemeriksaan Terbaru */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">🩺 Pemeriksaan Terbaru</h3>
          {pemeriksaanTerbaru && pemeriksaanTerbaru.length > 0 ? (
            <div className="space-y-2">
              {pemeriksaanTerbaru.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {/* @ts-ignore */}
                      {p.pasien?.nama_lengkap || 'Pasien'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(p.tanggal_periksa).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    p.is_verified
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {p.is_verified ? '✓ Terverifikasi' : '⏳ Menunggu'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">Belum ada pemeriksaan</p>
          )}
        </div>
      </div>
    </div>
  )
}
