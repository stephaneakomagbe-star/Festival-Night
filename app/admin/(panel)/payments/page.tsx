import { Check, X, FileText } from 'lucide-react'
import { db, one } from '@/lib/supabase'
import { confirmPayment, rejectPayment } from '../../actions'
import SubmitButton from '@/components/SubmitButton'
import AutoRefresh from '@/components/AutoRefresh'
export default async function Payments() {
  const s = db()
  const { data } = await s.from('payments').select('*,registrations(registration_reference,participants(*),ticket_types(name,price))').eq('payment_status', 'pending').order('created_at')
  const rows = await Promise.all((data ?? []).map(async (p: any) => ({ p, url: (await s.storage.from('receipts').createSignedUrl(p.receipt_path, 300)).data?.signedUrl })))
  return (<><AutoRefresh /><h1 className="mb-4 text-2xl font-bold">Paiements en attente ({rows.length})</h1><div className="space-y-4">
    {!rows.length && <div className="card">Aucun paiement en attente.</div>}
    {rows.map(({ p, url }) => { const r = one(p.registrations) as any, pa = r.participants, tt = r.ticket_types, ok = p.declared_amount === tt.price
      return (<div key={p.id} className="card grid gap-4 md:grid-cols-2"><div className="space-y-1">
        <p className="text-lg font-bold">{pa.first_name} {pa.last_name}</p><p>{pa.phone} · {pa.email}</p><p>Réf. inscription : <b>{r.registration_reference}</b></p>
        <p>Ticket : {tt.name}, attendu <b>{tt.price.toLocaleString('fr-FR')}</b> FCFA</p>
        <p className={ok ? '' : 'font-bold text-red-700'}>Déclaré : {p.declared_amount.toLocaleString('fr-FR')} FCFA {ok ? '' : '(montant différent)'}</p>
        <p>Opérateur : {p.operator} · Transaction : <b className="font-mono">{p.transaction_reference}</b></p>
        {url && <a href={url} target="_blank" rel="noreferrer" className="btn-ghost mt-2"><FileText size={16} />Voir le reçu</a>}</div>
        <div className="space-y-3"><form action={confirmPayment}><input type="hidden" name="id" value={p.id} /><SubmitButton className="btn w-full" confirm="Confirmer que l'argent est bien arrivé sur votre compte Mobile Money ?"><Check size={18} />Confirmer le paiement</SubmitButton></form>
        <form action={rejectPayment} className="space-y-2"><input type="hidden" name="id" value={p.id} /><input name="reason" placeholder="Motif du refus (facultatif)" className="input" /><SubmitButton className="btn-ghost w-full" confirm="Refuser ce paiement ?"><X size={18} />Refuser</SubmitButton></form></div></div>) })}</div></>)
}
