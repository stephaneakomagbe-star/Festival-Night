import { Copy, Clock, XCircle } from 'lucide-react'
import Link from 'next/link'
import { db, one } from '@/lib/supabase'
import { submitProof } from '../../actions'
import SubmitButton from '@/components/SubmitButton'
const ERR: Record<string, string> = { invalid: 'Champs invalides. Fichier accepté : JPG, PNG, WEBP ou PDF, 5 Mo maximum.', duplicate: 'Cette référence de transaction est déjà utilisée.', state: 'Cette demande ne peut plus être modifiée.', server: 'Erreur serveur, réessayez.' }
export default async function Pay({ params, searchParams }: { params: { ref: string }; searchParams: { error?: string } }) {
  const s = db(), ref = params.ref.toUpperCase()
  const { data: reg } = await s.from('registrations').select('registration_reference,payment_status,participants(first_name),ticket_types(name,price),payments(rejection_reason)').eq('registration_reference', ref).maybeSingle()
  if (!reg) return <main className="mx-auto max-w-xl p-8"><div className="card">Inscription introuvable.</div></main>
  const { data: methods } = await s.from('payment_methods').select('*').eq('active', true)
  const tt = one(reg.ticket_types as any) as any, pay = one(reg.payments as any) as any
  return (<main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
    <div className="card"><h1 className="text-2xl font-bold">Référence {ref}</h1><p className="mt-2 text-slate-600">Conservez cette référence : elle sert à retrouver votre ticket, avec votre numéro de téléphone.</p></div>
    {reg.payment_status === 'awaiting' && <>
      <div className="card"><h2 className="text-xl font-bold">1. Effectuez le transfert</h2>
        <p className="mt-2">Montant exact à payer : <b>{tt.price.toLocaleString('fr-FR')} FCFA</b> ({tt.name})</p>
        {!methods?.length ? <p className="mt-3">Moyens de paiement à définir.</p> : methods.map(m => <div key={m.id} className="mt-4 rounded-2xl bg-soft p-4"><p className="font-bold">{m.operator}</p><p className="flex items-center gap-2 text-lg"><Copy size={16} /><span className="select-all font-mono">{m.number}</span></p><p className="text-sm">Bénéficiaire : {m.beneficiary}</p>{m.instructions && <p className="mt-1 text-sm text-slate-600">{m.instructions}</p>}</div>)}
        <ol className="mt-4 list-decimal pl-5 text-sm text-slate-700"><li>Ouvrez votre application Mobile Money.</li><li>Transférez le montant au numéro indiqué.</li><li>Vérifiez montant et bénéficiaire.</li><li>Revenez ici envoyer la preuve.</li></ol></div>
      <div className="card"><h2 className="text-xl font-bold">2. Envoyez la preuve de paiement</h2>
        {searchParams.error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-red-700">{ERR[searchParams.error] ?? ERR.server}</p>}
        <form action={submitProof} encType="multipart/form-data" className="mt-4 space-y-4"><input type="hidden" name="ref" value={ref} />
          <div><label className="lbl" htmlFor="txn">Référence de la transaction</label><input id="txn" name="txn" required minLength={6} maxLength={40} className="input uppercase" /></div>
          <div><label className="lbl" htmlFor="amount">Montant envoyé (FCFA)</label><input id="amount" name="amount" type="number" min={1} required defaultValue={tt.price} className="input" /></div>
          <div><label className="lbl" htmlFor="operator">Opérateur utilisé</label><select id="operator" name="operator" required className="input">{(methods ?? []).map(m => <option key={m.id}>{m.operator}</option>)}</select></div>
          <div><label className="lbl" htmlFor="receipt">Capture d'écran ou reçu</label><input id="receipt" name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="input" /></div>
          <SubmitButton className="btn w-full">Envoyer ma preuve</SubmitButton></form></div></>}
    {reg.payment_status === 'pending' && <div className="card flex gap-3"><Clock className="shrink-0 text-brand" /><p>Votre demande a été envoyée. Votre paiement est en attente de vérification par l'organisateur. Vous recevrez votre ticket après confirmation.</p></div>}
    {reg.payment_status === 'rejected' && <div className="card flex gap-3"><XCircle className="shrink-0 text-red-600" /><p>Paiement refusé{pay?.rejection_reason ? ` : ${pay.rejection_reason}` : ''}.</p></div>}
    {reg.payment_status === 'confirmed' && <div className="card">Paiement confirmé. <Link className="font-semibold text-brand" href="/#ticket">Consulter mon ticket</Link></div>}
  </main>)
}
