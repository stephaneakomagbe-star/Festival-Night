import './globals.css'
import Link from 'next/link'
import { Ticket } from 'lucide-react'
import { db } from '@/lib/supabase'
export const dynamic = 'force-dynamic'
export async function generateMetadata() {
  const { data } = await db().from('events').select('name').limit(1).maybeSingle()
  return { title: data?.name ?? 'Billetterie', description: 'Billetterie officielle' }
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data: ev } = await db().from('events').select('name,logo_url').limit(1).maybeSingle()
  return (<html lang="fr"><body>
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
      <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-wide uppercase">
        {ev?.logo_url ? <img src={ev.logo_url} alt="" className="h-7" /> : <Ticket className="text-accent" size={22} />}{ev?.name}</Link>
      <nav className="flex gap-5 font-semibold text-brand"><Link href="/#acheter">Acheter</Link><Link href="/#ticket">Mon ticket</Link></nav></div></header>
    {children}
    <footer className="py-10 text-center text-sm text-slate-500">Billetterie officielle. Paiement vérifié par l'organisateur.</footer>
  </body></html>)
}
