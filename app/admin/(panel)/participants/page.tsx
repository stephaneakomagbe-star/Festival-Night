import { Download } from 'lucide-react'
import { db, one } from '@/lib/supabase'
export default async function Participants({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const { data } = await db().from('registrations').select('registration_reference,payment_status,created_at,participants(*),ticket_types(name,price),payments(transaction_reference),tickets(status)').order('created_at', { ascending: false }).limit(1000)
  const q = (searchParams.q ?? '').toLowerCase(), st = searchParams.status ?? ''
  const rows = (data ?? []).filter((r: any) => { const p = r.participants, pay = one(r.payments) as any
    return (!st || r.payment_status === st) && (!q || [p.first_name, p.last_name, p.phone, r.registration_reference, pay?.transaction_reference ?? ''].join(' ').toLowerCase().includes(q)) })
  return (<><div className="mb-4 flex flex-wrap items-center gap-3"><h1 className="mr-auto text-2xl font-bold">Participants ({rows.length})</h1>
    <form className="flex gap-2"><input name="q" defaultValue={searchParams.q} placeholder="Nom, téléphone, référence" className="input !w-64" />
      <select name="status" defaultValue={st} className="input !w-44"><option value="">Tous les statuts</option><option value="awaiting">Sans preuve</option><option value="pending">En attente</option><option value="confirmed">Confirmé</option><option value="rejected">Refusé</option></select><button className="btn">Filtrer</button></form>
    <a href="/admin/export" className="btn-ghost"><Download size={16} />CSV</a></div>
    <div className="card overflow-x-auto !p-0"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr>{['Nom', 'Téléphone', 'E-mail', 'Ticket', 'Montant', 'Transaction', 'Date', 'Paiement', 'Ticket'].map(h => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r: any) => { const p = r.participants, tt = r.ticket_types, pay = one(r.payments) as any, tk = one(r.tickets) as any
        return <tr key={r.registration_reference} className="border-t"><td className="p-3">{p.last_name} {p.first_name}</td><td className="p-3">{p.phone}</td><td className="p-3">{p.email}</td><td className="p-3">{tt.name}</td><td className="p-3">{tt.price}</td><td className="p-3 font-mono">{pay?.transaction_reference ?? ''}</td><td className="p-3">{new Date(r.created_at).toLocaleDateString('fr-FR')}</td><td className="p-3">{r.payment_status}</td><td className="p-3">{tk?.status ?? ''}</td></tr> })}</tbody></table></div></>)
}
