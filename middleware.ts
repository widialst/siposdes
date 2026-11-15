// middleware.ts
// RBAC Middleware: Proteksi rute + Security Headers di setiap response
// Berjalan di Edge Runtime sebelum request sampai ke halaman

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Rute publik — tidak perlu login
const PUBLIC_ROUTES = ['/', '/auth/login', '/auth/register', '/auth/callback']

// Rute khusus admin_bidan saja
const ADMIN_ONLY_ROUTES = [
  '/dashboard/users',
  '/dashboard/audit',
  '/dashboard/jadwal/create',
]

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, {
              ...options,
              httpOnly: true,     // ✅ Proteksi XSS: JS tidak bisa baca cookie
              secure: process.env.NODE_ENV === 'production', // ✅ HTTPS only di prod
              sameSite: 'lax',    // ✅ Proteksi CSRF
            })
          )
        },
      },
    }
  )

  // Ambil session user dari cookie (Supabase atau Demo Session)
  let user = null
  let role = request.cookies.get('siposdes_role')?.value || null

  try {
    const { data } = await supabase.auth.getUser()
    if (data?.user) {
      user = data.user
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      role = profile?.role || role
    }
  } catch {
    // Demo session fallback
  }

  const isAuthenticated = !!user || !!role
  const pathname = request.nextUrl.pathname

  // ── Auth Guard ───────────────────────────────────────────────────────────
  // Redirect ke login jika belum auth dan bukan public route
  if (!isAuthenticated && !PUBLIC_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'))) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect ke dashboard jika sudah login tapi akses halaman auth
  if (isAuthenticated && (pathname === '/auth/login' || pathname === '/auth/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ── RBAC Guard ───────────────────────────────────────────────────────────
  if (isAuthenticated && ADMIN_ONLY_ROUTES.some(r => pathname.startsWith(r))) {
    if (role !== 'admin_bidan') {
      return new NextResponse(
        JSON.stringify({ error: 'Akses ditolak. Hanya Bidan/Admin yang diizinkan.' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }
  }

  // ── Security Headers ─────────────────────────────────────────────────────
  // (Tambahan di middleware, sudah ada juga di next.config.ts untuk coverage ganda)
  const response = supabaseResponse
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  // Hapus header yang bocorkan info server
  response.headers.delete('X-Powered-By')
  response.headers.delete('Server')

  return response
}

export const config = {
  matcher: [
    // Jalankan di semua route kecuali file statis & Next.js internal
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
