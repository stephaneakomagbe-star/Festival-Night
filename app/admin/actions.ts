'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { db, sessionClient } from '@/lib/supabase'
import { requireAdmin } from '@/lib/auth'
export async function confirmPayment(fd: FormData) {
  const a = await requireAdmin()
  await db().rpc('confirm_payment', { p_payment: String(fd.get('id')), p_admin: a.id })
  revalidatePath('/admin', 'layout')
}
export async function rejectPayment(fd: FormData) {
  const a = await requireAdmin()
  await db().rpc('reject_payment', { p_payment: String(fd.get('id')), p_admin: a.id, p_reason: String(fd.get('reason') ?? '').slice(0, 300) })
  revalidatePath('/admin', 'layout')
}
export async function logout() {
  const a = await requireAdmin()
  await db().from('activity_logs').insert({ administrator_id: a.id, action: 'logout' })
  await sessionClient().auth.signOut()
  redirect('/admin/login')
}

const t = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()
const nz = (v: string) => (v === '' ? null : v)
const url = (v: string) => (/^https:\/\/[^\s'"()]+$/.test(v) ? v : null)
const log = (id: string, action: string, details?: object) => db().from('activity_logs').insert({ administrator_id: id, action, details })
export async function logLogin() { const a = await requireAdmin(); await log(a.id, 'login') }
export async function updateEvent(fd: FormData) {
  const a = await requireAdmin(), s = db()
  const { data: ev } = await s.from('events').select('id').limit(1).single()
  if (!ev || !t(fd, 'name')) return
  await s.from('events').update({ name: t(fd, 'name'), logo_url: url(t(fd, 'logo_url')), cover_image_url: url(t(fd, 'cover_image_url')), description: nz(t(fd, 'description')), event_date: nz(t(fd, 'event_date')), event_time: nz(t(fd, 'event_time')), location: nz(t(fd, 'location')), contact_information: nz(t(fd, 'contact_information')), registration_enabled: fd.get('registration_enabled') === 'on', updated_at: new Date().toISOString() }).eq('id', ev.id)
  await log(a.id, 'update_event'); revalidatePath('/', 'layout')
}
export async function saveTicketType(fd: FormData) {
  const a = await requireAdmin(), s = db(), id = t(fd, 'id')
  const price = Math.round(Number(t(fd, 'price'))), q = t(fd, 'quantity')
  if (!t(fd, 'name') || !(price >= 0)) return
  const row = { name: t(fd, 'name'), description: nz(t(fd, 'description')), price, quantity_available: q === '' ? null : Math.max(0, Math.round(Number(q))), active: fd.get('active') === 'on' }
  if (id) await s.from('ticket_types').update(row).eq('id', id)
  else { const { data: ev } = await s.from('events').select('id').limit(1).single(); await s.from('ticket_types').insert({ ...row, event_id: ev!.id }) }
  await log(a.id, 'save_ticket_type', { id: id || 'new', ...row }); revalidatePath('/', 'layout')
}
export async function savePaymentMethod(fd: FormData) {
  const a = await requireAdmin(), s = db(), id = t(fd, 'id')
  if (!t(fd, 'operator') || !t(fd, 'number') || !t(fd, 'beneficiary')) return
  const row = { operator: t(fd, 'operator'), number: t(fd, 'number'), beneficiary: t(fd, 'beneficiary'), instructions: nz(t(fd, 'instructions')), active: fd.get('active') === 'on' }
  if (id) await s.from('payment_methods').update(row).eq('id', id); else await s.from('payment_methods').insert(row)
  await log(a.id, 'save_payment_method', { id: id || 'new', operator: row.operator }); revalidatePath('/', 'layout')
}
