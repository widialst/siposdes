// app/(dashboard)/pasien/[id]/edit/page.tsx
// Form edit pasien — data di-prefill dari database

import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import EditPasienForm from './EditPasienForm'

export default async function EditPasienPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  const { data: pasien } = await supabase
    .from('pasien').select('*').eq('id', params.id).single()

  if (!pasien) notFound()

  // IDOR Check di server: redirect jika kader bukan pemilik data
  if (profile?.role === 'kader' && pasien.created_by !== user.id) {
    redirect('/dashboard/pasien?error=akses_ditolak')
  }

  return <EditPasienForm pasien={pasien} />
}
