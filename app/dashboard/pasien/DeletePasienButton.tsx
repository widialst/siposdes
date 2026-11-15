'use client'
// app/(dashboard)/pasien/DeletePasienButton.tsx
// Tombol hapus pasien dengan konfirmasi

import { deletePasienAction } from './actions'
import { useState } from 'react'

export default function DeletePasienButton({ id, nama }: { id: string; nama: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    if (!confirm(`Yakin ingin menonaktifkan data pasien "${nama}"?`)) return
    setLoading(true)
    const result = await deletePasienAction(id)
    if (result.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <>
      {error && <span className="text-xs text-red-600">{error}</span>}
      <button
        onClick={handleDelete}
        disabled={loading}
        className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100 disabled:opacity-50"
      >
        {loading ? '...' : '🗑️ Hapus'}
      </button>
    </>
  )
}
