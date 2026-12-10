import Link from 'next/link'
import { db } from '@/lib/supabase'
import AutoRefresh from '@/components/AutoRefresh'
export default async function Dashboard() {
  const s = db()
  const c = async (q: any) => (await q).count ?? 0
  const h = { count: 'exact' as const, head: true }
  const [total, pending, confirmed, rejected, tickets, used] = await Promise.all([
    c(s.from('registrations').select('id', h)), c(s.from('registrations').select('id', h).eq('payment_status', 'pending')),
    c(s.from('registrations').select('id', h).eq('payment_status', 'confirmed')), c(s.from('registrations').select('id', h).eq('payment_status', 'rejected')),
    c(s.from('tickets').select('id', h)), c(s.from('tickets').select('id', h).eq('status', 'used'))])
  const cards = [['Inscriptions', total], ['Paiements en attente', pending], ['Confirmés', confirmed], ['Refusés', rejected], ['Tickets générés', tickets], ['Déjà entrés', used], ['Pas encore arrivés', tickets - used]]
  return (<><AutoRefresh /><h1 className="mb-4 text-2xl font-bold">Tableau de bord</h1>
    {pending > 0 && <Link href="/admin/payments" className="mb-4 block rounded-2xl bg-amber-100 p-4 font-semibold text-amber-900">{pending} paiement(s) à vérifier. Ouvrir</Link>}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map(([l, n]) => <div key={l as string} className="card !p-5"><p className="text-3xl font-extrabold">{n}</p><p className="text-sm text-slate-600">{l}</p></div>)}</div></>)
}
