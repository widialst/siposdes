// app/(dashboard)/jadwal/page.tsx
// Daftar jadwal posyandu — semua user bisa lihat, hanya admin bisa kelola

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import DeleteJadwalButton from './DeleteJadwalButton'

export default async function JadwalPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const isAdmin = user.role === 'admin_bidan'
  const supabase = await createClient()

  let jadwalList: any[] = [
    {
      id: 'j-1',
      judul: 'Posyandu Rutin Balita & Imunisasi Dasar',
      tanggal: new Date().toISOString().split('T')[0],
      waktu_mulai: '08:30',
      waktu_selesai: '11:30',
      lokasi: 'Balai RW 03 Desa Seroja',
      deskripsi: 'Penimbangan balita, pengukuran tinggi badan, pemberian vitamin A dan imunisasi Polio/DPT.',
    },
    {
      id: 'j-2',
      judul: 'Pemeriksaan Ibu Hamil & Edukasi Gizi',
      tanggal: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
      waktu_mulai: '09:00',
      waktu_selesai: '12:00',
      lokasi: 'Puskesmas Pembantu Desa Seroja',
      deskripsi: 'Pemeriksaan USG dasar oleh Bidan Desa dan penyuluhan pencegahan stunting.',
    },
    {
      id: 'j-3',
      judul: 'Posyandu Lansia & Skrining PTM (Penyakit Tidak Menular)',
      tanggal: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
      waktu_mulai: '08:00',
      waktu_selesai: '11:00',
      lokasi: 'Balai Warga RT 02/RW 04',
      deskripsi: 'Cek tensi darah, gula darah sewaktu, dan senam lansia bersama.',
    },
  ]

  try {
    const { data } = await supabase
      .from('jadwal_posyandu')
      .select('id, judul, tanggal, waktu_mulai, waktu_selesai, lokasi, deskripsi')
      .order('tanggal', { ascending: true })

    if (data && data.length > 0) {
      jadwalList = data
    }
  } catch {}

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Jadwal Posyandu</h2>
          <p className="text-sm text-gray-500 mt-1">Jadwal kegiatan posyandu Seroja</p>
        </div>
        {isAdmin && (
          <Link href="/dashboard/jadwal/create"
            className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition">
            + Tambah Jadwal
          </Link>
        )}
      </div>

      {jadwalList && jadwalList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jadwalList.map((j) => {
            const isPast = j.tanggal < today
            const isToday = j.tanggal === today
            return (
              <div key={j.id}
                className={`bg-white rounded-xl border-l-4 shadow-sm p-5 ${
                  isToday ? 'border-emerald-500' : isPast ? 'border-gray-300 opacity-70' : 'border-blue-400'
                }`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    {isToday && (
                      <span className="inline-block mb-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                        📍 HARI INI
                      </span>
                    )}
                    <h3 className="font-semibold text-gray-900">{j.judul}</h3>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p>📅 {new Date(j.tanggal).toLocaleDateString('id-ID', {
                        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                      })}</p>
                      <p>⏰ {j.waktu_mulai}{j.waktu_selesai ? ` – ${j.waktu_selesai}` : ''} WIB</p>
                      <p>📍 {j.lokasi}</p>
                      {j.deskripsi && <p className="text-gray-500 text-xs mt-2">{j.deskripsi}</p>}
                    </div>
                  </div>
                  {isAdmin && (
                    <DeleteJadwalButton id={j.id} judul={j.judul} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">
          <p className="text-4xl mb-3">📅</p>
          <p>Belum ada jadwal posyandu.</p>
          {isAdmin && (
            <Link href="/dashboard/jadwal/create"
              className="inline-block mt-3 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700">
              + Tambah Jadwal Pertama
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
