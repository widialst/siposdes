// app/(auth)/layout.tsx
// Layout halaman autentikasi (login & register)

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SIPOSDES — Sistem Posyandu Desa',
  description: 'Sistem Informasi Posyandu Siklus Hidup Seroja',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-2xl mb-4 shadow-lg">
            <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SIPOSDES</h1>
          <p className="text-sm text-gray-500 mt-1">Posyandu Siklus Hidup Seroja</p>
        </div>
        {children}
      </div>
    </div>
  )
}
