import { Save } from 'lucide-react'
import { db } from '@/lib/supabase'
import { updateEvent, saveTicketType, savePaymentMethod } from '../../actions'
import SubmitButton from '@/components/SubmitButton'
const F = ({ l, n, v, t = 'text', req }: { l: string; n: string; v?: any; t?: string; req?: boolean }) => <div><label className="lbl">{l}</label><input name={n} type={t} defaultValue={v ?? ''} required={req} className="input" /></div>
const Save_ = () => <SubmitButton className="btn" pendingText="Enregistrement..."><Save size={16} />Enregistrer</SubmitButton>
export default async function Settings() {
  const s = db()
  const { data: ev } = await s.from('events').select('*').limit(1).single()
  const { data: types } = await s.from('ticket_types').select('*').order('price')
  const { data: methods } = await s.from('payment_methods').select('*').order('operator')
  return (<div className="space-y-8"><h1 className="text-2xl font-bold">Paramètres</h1>
    <form action={updateEvent} className="card space-y-4"><h2 className="text-xl font-bold">Événement</h2>
      <div className="grid gap-4 sm:grid-cols-2"><F l="Nom du festival" n="name" v={ev?.name} req /><F l="Lieu" n="location" v={ev?.location} /><F l="Date" n="event_date" v={ev?.event_date} t="date" /><F l="Heure" n="event_time" v={ev?.event_time} /><F l="URL du logo (https)" n="logo_url" v={ev?.logo_url} /><F l="URL de l'image de couverture (https)" n="cover_image_url" v={ev?.cover_image_url} /></div>
      <div><label className="lbl">Description</label><textarea name="description" defaultValue={ev?.description ?? ''} rows={3} className="input" /></div>
      <div><label className="lbl">Contacts</label><textarea name="contact_information" defaultValue={ev?.contact_information ?? ''} rows={2} className="input" /></div>
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="registration_enabled" defaultChecked={ev?.registration_enabled} />Inscriptions ouvertes</label><Save_ /></form>
    <section className="card space-y-4"><h2 className="text-xl font-bold">Catégories de tickets</h2>
      {[...(types ?? []), null].map((x: any) => <form key={x?.id ?? 'new'} action={saveTicketType} className="grid items-end gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-6"><input type="hidden" name="id" value={x?.id ?? ''} />
        <F l={x ? 'Nom' : 'Nouvelle catégorie : nom'} n="name" v={x?.name} req /><F l="Prix (FCFA)" n="price" v={x?.price} t="number" req /><F l="Quantité (vide = illimité)" n="quantity" v={x?.quantity_available} t="number" /><F l="Description" n="description" v={x?.description} />
        <label className="flex items-center gap-2 pb-3"><input type="checkbox" name="active" defaultChecked={x ? x.active : true} />Active</label><Save_ /></form>)}</section>
    <section className="card space-y-4"><h2 className="text-xl font-bold">Moyens de paiement Mobile Money</h2>
      {[...(methods ?? []), null].map((x: any) => <form key={x?.id ?? 'new'} action={savePaymentMethod} className="grid items-end gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-6"><input type="hidden" name="id" value={x?.id ?? ''} />
        <F l={x ? 'Opérateur' : 'Nouveau : opérateur'} n="operator" v={x?.operator} req /><F l="Numéro" n="number" v={x?.number} req /><F l="Bénéficiaire" n="beneficiary" v={x?.beneficiary} req /><F l="Instructions" n="instructions" v={x?.instructions} />
        <label className="flex items-center gap-2 pb-3"><input type="checkbox" name="active" defaultChecked={x ? x.active : true} />Actif</label><Save_ /></form>)}</section></div>)
}
