'use client'
// app/(dashboard)/users/UserActions.tsx
// Tombol interaktif untuk toggle status & ubah role user

import { useState } from 'react'
import { toggleUserStatusAction, changeUserRoleAction, deleteUserAction } from './actions'
import type { UserRole } from '@/types/database'

interface Props {
  targetId: string
  currentStatus: boolean
  currentRole: UserRole
  isSelf: boolean
}

export default function UserActions({ targetId, currentStatus, currentRole, isSelf }: Props) {
  const [loading, setLoading] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function handleToggle() {
    setLoading('toggle')
    const res = await toggleUserStatusAction(targetId, currentStatus)
    setMsg(res.error || res.success || '')
    setLoading(null)
  }

  async function handleRoleChange(newRole: UserRole) {
    if (!confirm(`Ubah role menjadi "${newRole}"?`)) return
    setLoading('role')
    const res = await changeUserRoleAction(targetId, newRole)
    setMsg(res.error || res.success || '')
    setLoading(null)
  }

  async function handleDelete() {
    if (!confirm('Yakin ingin menghapus pengguna ini? Tindakan ini tidak dapat dibatalkan.')) return
    setLoading('delete')
    const res = await deleteUserAction(targetId)
    setMsg(res.error || res.success || '')
    setLoading(null)
  }

  if (isSelf) return <span className="text-xs text-gray-400 italic">—</span>

  return (
    <div className="flex flex-col gap-1 items-center">
      {msg && <p className="text-xs text-emerald-600 max-w-[120px] text-center">{msg}</p>}
      <div className="flex gap-1">
        {/* Toggle Status */}
        <button onClick={handleToggle} disabled={!!loading}
          className={`px-2 py-1 text-xs rounded transition disabled:opacity-50 ${
            currentStatus
              ? 'bg-red-50 text-red-600 hover:bg-red-100'
              : 'bg-green-50 text-green-600 hover:bg-green-100'
          }`}>
          {loading === 'toggle' ? '...' : currentStatus ? '🚫 Nonaktifkan' : '✅ Aktifkan'}
        </button>

        {/* Ubah Role */}
        <select
          disabled={!!loading}
          value={currentRole}
          onChange={(e) => handleRoleChange(e.target.value as UserRole)}
          className="px-1 py-1 text-xs border border-gray-300 rounded bg-white disabled:opacity-50 cursor-pointer">
          <option value="kader">Kader</option>
          <option value="admin_bidan">Bidan</option>
        </select>

        {/* Hapus */}
        <button onClick={handleDelete} disabled={!!loading}
          className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100 transition disabled:opacity-50"
          title="Hapus pengguna">
          {loading === 'delete' ? '...' : '🗑️'}
        </button>
      </div>
    </div>
  )
}
