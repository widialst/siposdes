// app/(dashboard)/layout.tsx
// Layout dashboard dengan sidebar navigasi & info user

import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { logoutAction } from '@/app/auth/login/actions'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard — SIPOSDES',
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/login')

  const isAdmin = user.role === 'admin_bidan'

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '🏠', forAll: true },
    { href: '/dashboard/pasien', label: 'Data Pasien', icon: '👥', forAll: true },
    { href: '/dashboard/pemeriksaan', label: 'Pemeriksaan', icon: '🩺', forAll: true },
    { href: '/dashboard/jadwal', label: 'Jadwal', icon: '📅', forAll: true },
    { href: '/dashboard/users', label: 'Kelola Pengguna', icon: '⚙️', forAll: false }, // Admin only
    { href: '/dashboard/audit', label: 'Audit Log', icon: '📋', forAll: false },        // Admin only
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-emerald-800 text-white flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-emerald-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center text-lg">❤️</div>
            <div>
              <p className="font-bold text-sm">SIPOSDES</p>
              <p className="text-xs text-emerald-300">Seroja Posyandu</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-emerald-700">
          <p className="text-xs text-emerald-300 mb-1">Login sebagai</p>
          <p className="font-semibold text-sm truncate">{user.nama_lengkap || 'Pengguna'}</p>
          <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full font-medium ${
            isAdmin ? 'bg-yellow-400 text-yellow-900' : 'bg-emerald-400 text-emerald-900'
          }`}>
            {isAdmin ? '👑 Bidan/Admin' : '🌿 Kader'}
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            if (!item.forAll && !isAdmin) return null
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-emerald-100 hover:bg-emerald-700 hover:text-white transition"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-emerald-700">
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-emerald-200 hover:bg-red-600 hover:text-white transition"
            >
              <span>🚪</span>
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-800">
            Sistem Posyandu Desa Siklus Hidup Seroja
          </h1>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleDateString('id-ID', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            })}
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
