'use client'
// app/(dashboard)/jadwal/DeleteJadwalButton.tsx
import { deleteJadwalAction } from './actions'
import { useState } from 'react'

export default function DeleteJadwalButton({ id, judul }: { id: string; judul: string }) {
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm(`Hapus jadwal "${judul}"?`)) return
    setLoading(true)
    const result = await deleteJadwalAction(id)
    if (result.error) { alert(result.error); setLoading(false) }
  }

  return (
    <button onClick={handleDelete} disabled={loading}
      className="shrink-0 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
      title="Hapus jadwal">
      {loading ? '...' : '🗑️'}
    </button>
  )
}
