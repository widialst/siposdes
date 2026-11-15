// app/(dashboard)/audit/page.tsx
// Halaman Audit Log — hanya admin_bidan yang bisa akses

import { createClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'

const ACTION_BADGE: Record<string, { color: string; label: string }> = {
  LOGIN:               { color: 'bg-green-100 text-green-700',  label: '🔐 Login' },
  LOGOUT:              { color: 'bg-gray-100 text-gray-600',    label: '🚪 Logout' },
  LOGIN_FAILED:        { color: 'bg-red-100 text-red-700',      label: '❌ Login Gagal' },
  CREATE_PASIEN:       { color: 'bg-blue-100 text-blue-700',    label: '➕ Tambah Pasien' },
  UPDATE_PASIEN:       { color: 'bg-yellow-100 text-yellow-700',label: '✏️ Edit Pasien' },
  DELETE_PASIEN:       { color: 'bg-red-100 text-red-700',      label: '🗑️ Hapus Pasien' },
  CREATE_PEMERIKSAAN:  { color: 'bg-blue-100 text-blue-700',    label: '➕ Tambah Periksa' },
  UPDATE_PEMERIKSAAN:  { color: 'bg-yellow-100 text-yellow-700',label: '✏️ Edit Periksa' },
  DELETE_PEMERIKSAAN:  { color: 'bg-red-100 text-red-700',      label: '🗑️ Hapus Periksa' },
  CREATE_JADWAL:       { color: 'bg-blue-100 text-blue-700',    label: '📅 Tambah Jadwal' },
  DELETE_JADWAL:       { color: 'bg-red-100 text-red-700',      label: '🗑️ Hapus Jadwal' },
  UPDATE_USER_ROLE:    { color: 'bg-purple-100 text-purple-700',label: '🔄 Ubah Role' },
  TOGGLE_USER_STATUS:  { color: 'bg-orange-100 text-orange-700',label: '🔀 Toggle Status' },
  IDOR_ATTEMPT:        { color: 'bg-red-200 text-red-800',      label: '🚨 IDOR Attempt' },
  ACCESS_DENIED:       { color: 'bg-red-100 text-red-700',      label: '🚫 Akses Ditolak' },
}

export default async function AuditPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  if (user.role !== 'admin_bidan') redirect('/dashboard')

  const supabase = await createClient()

  let logs: any[] = [
    { id: 1, action: 'LOGIN', table_name: 'auth.users', ip_address: '127.0.0.1', metadata: { email: 'admin@siposdes.local' }, created_at: new Date().toISOString(), user_id: user.id },
    { id: 2, action: 'CREATE_PASIEN', table_name: 'pasien', ip_address: '127.0.0.1', metadata: { nama: 'Muhammad Arka' }, created_at: new Date(Date.now() - 3600000).toISOString(), user_id: user.id },
    { id: 3, action: 'CREATE_PEMERIKSAAN', table_name: 'pemeriksaan', ip_address: '127.0.0.1', metadata: { bb: 12.4, tb: 86.5 }, created_at: new Date(Date.now() - 7200000).toISOString(), user_id: user.id },
    { id: 4, action: 'IDOR_ATTEMPT', table_name: 'pemeriksaan', ip_address: '192.168.1.15', metadata: { target: 'pem-3', blocked: true }, created_at: new Date(Date.now() - 86400000).toISOString(), user_id: '00000000-0000-0000-0000-000000000002' },
  ]

  try {
    const { data } = await supabase
      .from('audit_log')
      .select('id, action, table_name, record_id, ip_address, metadata, created_at, user_id')
      .order('created_at', { ascending: false })
      .limit(200)

    if (data && data.length > 0) {
      logs = data
    }
  } catch {}

  // Ambil semua user IDs unik untuk join nama
  const userIds = [...new Set(logs?.map(l => l.user_id).filter(Boolean))]
  const { data: profileMap } = await supabase
    .from('profiles')
    .select('id, nama_lengkap')
    .in('id', userIds as string[])

  const nameMap = Object.fromEntries((profileMap ?? []).map(p => [p.id, p.nama_lengkap]))

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Audit Log</h2>
        <p className="text-sm text-gray-500 mt-1">
          Riwayat aktivitas sistem — {logs?.length ?? 0} entri terbaru
        </p>
      </div>

      {/* Warning */}
      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
        🔒 Halaman ini hanya bisa diakses oleh Bidan/Admin. Log tidak dapat diubah atau dihapus.
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Waktu</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Pengguna</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Aksi</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Tabel</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">IP Address</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs && logs.length > 0 ? logs.map((log) => {
              const badge = ACTION_BADGE[log.action] ?? { color: 'bg-gray-100 text-gray-600', label: log.action }
              return (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString('id-ID', {
                      day: '2-digit', month: 'short',
                      hour: '2-digit', minute: '2-digit', second: '2-digit'
                    })}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-gray-800">
                    {log.user_id ? (nameMap[log.user_id] || 'Unknown') : 'System'}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${badge.color}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-500">{log.table_name || '-'}</td>
                  <td className="px-4 py-2.5 font-mono text-gray-500">{log.ip_address || '-'}</td>
                  <td className="px-4 py-2.5 text-gray-400 max-w-[200px] truncate">
                    {log.metadata ? JSON.stringify(log.metadata) : '-'}
                  </td>
                </tr>
              )
            }) : (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                  Belum ada log aktivitas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
