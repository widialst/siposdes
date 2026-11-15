// app/(dashboard)/pemeriksaan/[id]/edit/page.tsx
// Edit pemeriksaan — IDOR check di server sebelum render form

import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import EditPemeriksaanForm from './EditPemeriksaanForm'

export default async function EditPemeriksaanPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  const { data: pemeriksaan } = await supabase
    .from('pemeriksaan').select('*').eq('id', params.id).single()

  if (!pemeriksaan) notFound()

  // !! IDOR Protection di Server Component !!
  if (profile?.role === 'kader' && pemeriksaan.kader_id !== user.id) {
    redirect('/dashboard/pemeriksaan?error=akses_ditolak')
  }

  return <EditPemeriksaanForm pemeriksaan={pemeriksaan} isAdmin={profile?.role === 'admin_bidan'} />
}
