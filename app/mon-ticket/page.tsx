import { redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { db, one } from '@/lib/supabase'
import TicketPdf from '@/components/TicketPdf'
export default async function MyTicket({ searchParams }: { searchParams: { ref?: string; phone?: string } }) {
  const ref = (searchParams.ref ?? '').trim().toUpperCase(), phone = (searchParams.phone ?? '').replace(/\D/g, '')
  if (!ref || !phone) redirect('/?error=notfound#ticket')
  const { data: ev } = await db().from('events').select('name,event_date').limit(1).single()
  const { data: reg } = await db().from('registrations').select('payment_status,participants(first_name,last_name,phone),ticket_types(name),tickets(unique_ticket_code,qr_token,status),payments(rejection_reason)').eq('registration_reference', ref).maybeSingle()
  const p = one(reg?.participants as any) as any
  if (!reg || !p || p.phone !== phone) redirect('/?error=notfound#ticket')
  const tk = one(reg.tickets as any) as any, tt = one(reg.ticket_types as any) as any, pay = one(reg.payments as any) as any
  const qr = reg.payment_status === 'confirmed' && tk ? await QRCode.toDataURL(tk.qr_token, { width: 480, margin: 1 }) : null
  const name = `${p.first_name} ${p.last_name}`, date = ev?.event_date ? new Date(ev.event_date).toLocaleDateString('fr-FR') : 'À définir'
  return (<main className="mx-auto max-w-md px-4 py-8"><div className="card text-center">
    {qr && tk ? <><p className="text-sm text-slate-500">{ev?.name}</p><h1 className="text-2xl font-bold">{name}</h1><p>{tt.name} · {date}</p>
      <img src={qr} alt="QR Code du ticket" className="mx-auto my-4 h-64 w-64" /><p className="font-mono">{tk.unique_ticket_code}</p>
      <p className="my-3 font-semibold">{tk.status === 'used' ? 'Ticket déjà utilisé' : tk.status === 'valid' ? 'Ticket valide' : 'Ticket annulé'}</p>
      <TicketPdf festival={ev?.name ?? ''} name={name} code={tk.unique_ticket_code} category={tt.name} date={date} qr={qr} /></> :
    reg.payment_status === 'rejected' ? <p>Paiement refusé{pay?.rejection_reason ? ` : ${pay.rejection_reason}` : ''}.</p> :
    reg.payment_status === 'awaiting' ? <p>Aucune preuve de paiement envoyée. <a className="text-brand underline" href={`/payer/${ref}`}>Envoyer la preuve</a></p> :
    <p>Votre paiement est en attente de vérification par l'organisateur.</p>}
  </div></main>)
}
