// app/error.tsx
// Halaman error global — tidak bocorkan stack trace ke user

'use client'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error, reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error ke console (di production: kirim ke logging service)
    console.error('[App Error]', error.digest)
  }, [error])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Terjadi Kesalahan</h1>
        {/* Tidak tampilkan pesan error asli ke user — cegah info disclosure */}
        <p className="text-gray-600 mb-6">
          Maaf, terjadi kesalahan pada sistem. Tim teknis telah diberitahu.
          {error.digest && (
            <span className="block text-xs text-gray-400 mt-1">Error ID: {error.digest}</span>
          )}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset}
            className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition">
            Coba Lagi
          </button>
          <Link href="/dashboard"
            className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
