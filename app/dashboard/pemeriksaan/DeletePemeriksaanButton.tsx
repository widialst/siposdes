'use client'
// app/(dashboard)/pemeriksaan/DeletePemeriksaanButton.tsx
import { deletePemeriksaanAction } from './actions'
import { useState } from 'react'

export default function DeletePemeriksaanButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm('Yakin ingin menghapus data pemeriksaan ini?')) return
    setLoading(true)
    const result = await deletePemeriksaanAction(id)
    if (result.error) { alert(result.error); setLoading(false) }
  }

  return (
    <button onClick={handleDelete} disabled={loading}
      className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100 disabled:opacity-50">
      {loading ? '...' : '🗑️ Hapus'}
    </button>
  )
}
