// app/page.tsx
// Root page — redirect ke dashboard jika sudah login, ke login jika belum

import { getCurrentUser } from '@/lib/auth/session'
import { redirect } from 'next/navigation'

export default async function RootPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect('/dashboard')
  } else {
    redirect('/auth/login')
  }
}
