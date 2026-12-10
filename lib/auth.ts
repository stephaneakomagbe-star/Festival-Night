import { redirect } from 'next/navigation'
import { db, sessionClient } from './supabase'
export async function getAdmin() {
  const { data: { user } } = await sessionClient().auth.getUser()
  if (!user) return null
  const { data } = await db().from('administrators').select('id').eq('auth_user_id', user.id).eq('active', true).maybeSingle()
  return data ? { id: data.id as string } : null
}
export async function requireAdmin() {
  const a = await getAdmin()
  if (!a) redirect('/admin/login')
  return a
}
