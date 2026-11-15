// app/not-found.tsx
// Halaman 404 custom — tidak bocorkan info sensitif

import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">🏥</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
        <p className="text-gray-600 mb-6">Halaman yang Anda cari tidak ditemukan.</p>
        <Link href="/dashboard"
          className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  )
}
