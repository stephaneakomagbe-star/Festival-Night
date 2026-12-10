import { NextResponse } from 'next/server'
import { db } from '@/lib/supabase'
import { getAdmin } from '@/lib/auth'
const cell = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"` }
export async function GET() {
  if (!(await getAdmin())) return new NextResponse('Non autorisé', { status: 401 })
  const { data } = await db().from('registrations').select('registration_reference,payment_status,created_at,participants(*),ticket_types(name,price),payments(transaction_reference)')
  const one = (v: any) => (Array.isArray(v) ? v[0] : v)
  const lines = [['Nom', 'Prénom', 'Téléphone', 'E-mail', 'Ticket', 'Prix', 'Référence', 'Transaction', 'Statut', 'Date'].join(',')]
  for (const r of (data ?? []) as any[]) { const p = r.participants, t = r.ticket_types
    lines.push([p.last_name, p.first_name, p.phone, p.email, t.name, t.price, r.registration_reference, one(r.payments)?.transaction_reference, r.payment_status, r.created_at].map(cell).join(',')) }
  return new NextResponse('\ufeff' + lines.join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="participants.csv"' } })
}
