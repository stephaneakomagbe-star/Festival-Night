import { CalendarDays, MapPin, Smartphone, Upload, ShieldCheck, QrCode, Search } from 'lucide-react'
import { db } from '@/lib/supabase'
import { register } from './actions'
import SubmitButton from '@/components/SubmitButton'
const ERR: Record<string, string> = { invalid: 'Vérifiez les champs : tous sont obligatoires, le téléphone et l\'e-mail doivent être valides.', closed: 'Les inscriptions sont fermées.', soldout: 'Cette catégorie est complète.', server: 'Erreur serveur, réessayez.', duplicate: 'Une inscription existe déjà avec ce numéro pour ce ticket. Utilisez « Consulter mon ticket » avec votre référence.', notfound: 'Aucun ticket ne correspond à ces informations.' }
export default async function Home({ searchParams }: { searchParams: { error?: string } }) {
  const s = db()
  const { data: ev } = await s.from('events').select('*').limit(1).single()
  const { data: types } = await s.from('ticket_types').select('id,name,description,price').eq('active', true).order('price')
  const date = ev?.event_date ? new Date(ev.event_date).toLocaleDateString('fr-FR', { dateStyle: 'full' }) : 'À définir'
  const steps = [[Smartphone, 'Inscrivez-vous', 'Choisissez votre ticket et renseignez vos coordonnées.'], [Upload, 'Payez et envoyez la preuve', 'Transfert Mobile Money, puis référence et reçu.'], [ShieldCheck, 'Attendez la validation', 'L\'organisateur vérifie la réception de l\'argent.'], [QrCode, 'Recevez votre ticket', 'QR Code personnel à présenter à l\'entrée.']] as const
  return (<main className="mx-auto max-w-6xl space-y-10 px-4 py-8">
    <section className="rounded-3xl bg-gradient-to-br from-ink to-brand px-6 py-14 text-white sm:px-16" style={ev?.cover_image_url ? { backgroundImage: `linear-gradient(135deg,rgba(22,34,79,.92),rgba(47,79,196,.8)),url(${ev.cover_image_url})`, backgroundSize: 'cover' } : undefined}>
      <p className="text-xs font-bold tracking-[.3em] uppercase">Billetterie officielle</p>
      <h1 className="mt-4 text-5xl font-extrabold leading-tight sm:text-7xl">Ton entrée.<br /><span className="text-indigo-300">Ton QR Code.</span></h1>
      <p className="mt-5 max-w-xl text-lg">{ev?.description}</p>
      <div className="mt-5 flex flex-wrap gap-5"><span className="flex items-center gap-2"><CalendarDays size={18} />{date}{ev?.event_time ? ` à ${ev.event_time}` : ''}</span><span className="flex items-center gap-2"><MapPin size={18} />{ev?.location}</span></div>
      <a href="#acheter" className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-bold text-brand">Acheter un ticket</a></section>
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([I, t, d]) => <div key={t} className="card !p-5"><I className="text-brand" /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</section>
    <section id="acheter" className="mx-auto max-w-2xl scroll-mt-6"><div className="card">
      <h2 className="text-2xl font-bold">Acheter un ticket</h2>
      <p className="mt-2 text-slate-600">Le ticket sera activé uniquement après vérification du paiement par l'organisateur.</p>
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">{ERR[searchParams.error] ?? ERR.server}</p>}
      {!ev?.registration_enabled ? <p className="mt-4 font-semibold">Les inscriptions sont fermées.</p> : !types?.length ? <p className="mt-4">Tarifs à définir.</p> :
      <form action={register} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="lbl" htmlFor="last">Nom</label><input id="last" name="last" required maxLength={80} className="input" /></div><div><label className="lbl" htmlFor="first">Prénom</label><input id="first" name="first" required maxLength={80} className="input" /></div></div>
        <div><label className="lbl" htmlFor="phone">Numéro de téléphone</label><input id="phone" name="phone" type="tel" inputMode="tel" required className="input" /></div>
        <div><label className="lbl" htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="lbl" htmlFor="tt">Type de ticket</label><select id="tt" name="ticket_type" required className="input">{types.map(t => <option key={t.id} value={t.id}>{t.name} : {t.price.toLocaleString('fr-FR')} FCFA</option>)}</select></div>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <SubmitButton className="btn w-full">Continuer</SubmitButton></form>}
    </div></section>
    <section id="ticket" className="mx-auto max-w-2xl scroll-mt-6"><div className="card">
      <h2 className="text-2xl font-bold">Consulter mon ticket</h2>
      {searchParams.error === 'notfound' && <p role="alert" className="mt-3 text-red-700">{ERR.notfound}</p>}
      <form action="/mon-ticket" className="mt-4 space-y-3"><input name="ref" required placeholder="Référence d'inscription" className="input uppercase" /><input name="phone" type="tel" required placeholder="Numéro de téléphone utilisé" className="input" /><button className="btn"><Search size={18} />Consulter</button></form>
    </div></section>
    <section className="mx-auto max-w-2xl"><h2 className="mb-3 text-2xl font-bold">Questions fréquentes</h2><div className="space-y-2">
      {[['Quand recevrai-je mon ticket ?', 'Dès que l\'organisateur a vérifié la réception de votre paiement. Revenez sur « Consulter mon ticket ».'], ['Mon ticket est-il valable dès l\'envoi du reçu ?', 'Non. Un reçu envoyé ne vaut jamais validation : seul l\'organisateur confirme le paiement.'], ['Que faire si mon paiement est refusé ?', 'Le motif s\'affiche sur votre page. Contactez l\'organisateur : ' + (ev?.contact_information ?? 'contact à définir') + '.'], ['Comment retrouver mon ticket ?', 'Avec votre référence d\'inscription et le numéro de téléphone utilisé à l\'achat.']].map(([q, a]) => <details key={q} className="card !p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-slate-600">{a}</p></details>)}</div></section></main>)
}
