'use server'
// app/(dashboard)/users/actions.ts
// Kelola user: toggle status aktif, ubah role — hanya admin_bidan

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { writeAuditLog } from '@/lib/utils/auditLog'
import { revalidatePath } from 'next/cache'
import type { UserRole } from '@/types/database'

export interface ActionResult {
  error?: string
  success?: string
}

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sesi tidak valid.', user: null }

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()

  if (profile?.role !== 'admin_bidan') {
    await writeAuditLog({ userId: user.id, action: 'ACCESS_DENIED', tableName: 'profiles' })
    return { error: 'Akses ditolak.', user: null }
  }
  return { error: null, user }
}

// ─── Toggle aktif/nonaktif user ──────────────────────────────────────────
export async function toggleUserStatusAction(
  targetId: string, currentStatus: boolean
): Promise<ActionResult> {
  const { error, user } = await requireAdmin()
  if (error || !user) return { error: error! }

  // Admin tidak bisa menonaktifkan dirinya sendiri
  if (targetId === user.id) {
    return { error: 'Tidak dapat menonaktifkan akun Anda sendiri.' }
  }

  const supabase = await createClient()
  const { error: dbErr } = await supabase
    .from('profiles')
    .update({ is_active: !currentStatus })
    .eq('id', targetId)

  if (dbErr) return { error: 'Gagal mengubah status pengguna.' }

  await writeAuditLog({
    userId: user.id, action: 'TOGGLE_USER_STATUS',
    tableName: 'profiles', recordId: targetId,
    metadata: { newStatus: !currentStatus },
  })

  revalidatePath('/dashboard/users')
  return { success: `Status pengguna berhasil ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}.` }
}

// ─── Ubah role user ───────────────────────────────────────────────────────
export async function changeUserRoleAction(
  targetId: string, newRole: UserRole
): Promise<ActionResult> {
  const { error, user } = await requireAdmin()
  if (error || !user) return { error: error! }

  if (targetId === user.id) {
    return { error: 'Tidak dapat mengubah role akun Anda sendiri.' }
  }

  if (!['admin_bidan', 'kader'].includes(newRole)) {
    return { error: 'Role tidak valid.' }
  }

  const supabase = await createClient()
  const { error: dbErr } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', targetId)

  if (dbErr) return { error: 'Gagal mengubah role pengguna.' }

  await writeAuditLog({
    userId: user.id, action: 'UPDATE_USER_ROLE',
    tableName: 'profiles', recordId: targetId,
    metadata: { newRole },
  })

  revalidatePath('/dashboard/users')
  return { success: `Role pengguna berhasil diubah menjadi ${newRole}.` }
}

// ─── Hapus user (via Supabase Auth Admin) ────────────────────────────────
export async function deleteUserAction(targetId: string): Promise<ActionResult> {
  const { error, user } = await requireAdmin()
  if (error || !user) return { error: error! }

  if (targetId === user.id) {
    return { error: 'Tidak dapat menghapus akun Anda sendiri.' }
  }

  const adminClient = await createAdminClient()
  const { error: authErr } = await adminClient.auth.admin.deleteUser(targetId)

  if (authErr) return { error: 'Gagal menghapus pengguna.' }

  await writeAuditLog({
    userId: user.id, action: 'TOGGLE_USER_STATUS',
    tableName: 'profiles', recordId: targetId,
    metadata: { action: 'DELETE' },
  })

  revalidatePath('/dashboard/users')
  return { success: 'Pengguna berhasil dihapus.' }
}
