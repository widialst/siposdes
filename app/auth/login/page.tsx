'use client'
// app/auth/login/page.tsx

import { useActionState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { loginAction } from './actions'
import type { ActionResult } from './actions'

const initialState: ActionResult = {}

// Komponen terpisah untuk useSearchParams (wajib dibungkus Suspense)
function SearchParamsAlerts() {
  const searchParams = useSearchParams()
  const justRegistered = searchParams.get('registered') === 'true'
  const authError = searchParams.get('error')
  return (
    <>
      {justRegistered && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          ✅ Akun berhasil dibuat! Silakan login.
        </div>
      )}
      {authError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ Sesi tidak valid. Silakan login kembali.
        </div>
      )}
    </>
  )
}

function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState)

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Masuk ke Akun</h2>

      {/* Alert dari URL params */}
      <Suspense fallback={null}>
        <SearchParamsAlerts />
      </Suspense>

      {/* Alert: error dari Server Action */}
      {state.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={100}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition ${
              state.fieldErrors?.email ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="nama@email.com"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition ${
              state.fieldErrors?.password ? 'border-red-400 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="••••••••"
          />
          {state.fieldErrors?.password && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Memproses...
            </span>
          ) : 'Masuk'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-500">
        Belum punya akun?{' '}
        <Link href="/auth/register" className="text-emerald-600 hover:text-emerald-700 font-medium">
          Daftar di sini
        </Link>
      </p>

      <p className="mt-6 text-xs text-center text-gray-400">
        🔒 Dilindungi enkripsi &amp; rate limiting — maks 5 percobaan per 15 menit
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="bg-white rounded-2xl shadow-xl p-8 text-center text-gray-500">Memuat...</div>}>
      <LoginForm />
    </Suspense>
  )
}
