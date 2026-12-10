'use server'
import { redirect } from 'next/navigation'
import { db } from '@/lib/supabase'
const digits = (s: string) => s.replace(/\D/g, '')
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()

export async function register(fd: FormData) {
  const first = str(fd, 'first'), last = str(fd, 'last'), email = str(fd, 'email').toLowerCase(), phone = digits(str(fd, 'phone')), tt = str(fd, 'ticket_type')
  if (!first || !last || phone.length < 8 || phone.length > 13 || !/^\S+@\S+\.\S+$/.test(email) || first.length > 80 || last.length > 80) redirect('/?error=invalid#acheter')
  if (str(fd, 'website')) redirect('/')
  const s = db()
  const { data: ev } = await s.from('events').select('id,registration_enabled').limit(1).single()
  if (!ev?.registration_enabled) redirect('/?error=closed#acheter')
  const { data: t } = await s.from('ticket_types').select('id,quantity_available').eq('id', tt).eq('event_id', ev.id).eq('active', true).maybeSingle()
  if (!t) redirect('/?error=invalid#acheter')
  if (t.quantity_available != null) {
    const { count } = await s.from('registrations').select('id', { count: 'exact', head: true }).eq('ticket_type_id', t.id).neq('payment_status', 'rejected')
    if ((count ?? 0) >= t.quantity_available) redirect('/?error=soldout#acheter')
  }
  const { data: ex } = await s.from('registrations').select('registration_reference,participants!inner(phone)').eq('participants.phone', phone).eq('ticket_type_id', t.id).eq('payment_status', 'awaiting').limit(1)
  if (ex?.length) redirect(`/payer/${ex[0].registration_reference}`)
  // Anti-doublon : même téléphone + même catégorie déjà validée/en attente, ou créée il y a moins de 2 minutes
  const { data: prev } = await s.from('participants').select('id,registrations(ticket_type_id,payment_status,created_at)').eq('phone', phone)
  const since = Date.now() - 120000
  const dup = (prev ?? []).some((x: any) => (x.registrations ?? []).some((r: any) => r.ticket_type_id === t.id && (r.payment_status === 'pending' || r.payment_status === 'confirmed' || (r.payment_status === 'awaiting' && new Date(r.created_at).getTime() > since))))
  if (dup) redirect('/?error=duplicate#acheter')
  const { data: p } = await s.from('participants').insert({ first_name: first, last_name: last, phone, email }).select('id').single()
  const { data: r } = p ? await s.from('registrations').insert({ participant_id: p.id, ticket_type_id: t.id, event_id: ev.id }).select('registration_reference').single() : { data: null }
  if (!r) redirect('/?error=server#acheter')
  redirect(`/payer/${r.registration_reference}`)
}

export async function submitProof(fd: FormData) {
  const ref = str(fd, 'ref').toUpperCase(), txn = str(fd, 'txn').toUpperCase(), operator = str(fd, 'operator'), amount = Number(str(fd, 'amount')), file = fd.get('receipt') as File | null
  const back = (e: string) => redirect(`/payer/${ref}?error=${e}`)
  const s = db()
  const { data: reg } = await s.from('registrations').select('id,payment_status').eq('registration_reference', ref).maybeSingle()
  if (!reg || reg.payment_status !== 'awaiting') back('state')
  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' } as Record<string, string>)[file?.type ?? '']
  if (txn.length < 6 || txn.length > 40 || !operator || !(amount > 0) || !file || !ext || file.size > 5 * 1024 * 1024 || file.size === 0) back('invalid')
  const path = `${reg!.id}/${crypto.randomUUID()}.${ext}`
  const up = await s.storage.from('receipts').upload(path, Buffer.from(await file!.arrayBuffer()), { contentType: file!.type })
  if (up.error) back('server')
  const ins = await s.from('payments').insert({ registration_id: reg!.id, operator, declared_amount: Math.round(amount), transaction_reference: txn, receipt_path: path })
  if (ins.error) { await s.storage.from('receipts').remove([path]); back(ins.error.code === '23505' ? 'duplicate' : 'server') }
  await s.from('registrations').update({ payment_status: 'pending' }).eq('id', reg!.id)
  redirect(`/payer/${ref}`)
}
