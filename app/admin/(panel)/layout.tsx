import Link from 'next/link'
import { LayoutDashboard, CreditCard, Users, ScanLine, LogOut, Settings } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import { logout } from '../actions'
export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  const nav = [['/admin', LayoutDashboard, 'Tableau de bord'], ['/admin/payments', CreditCard, 'Paiements'], ['/admin/participants', Users, 'Participants'], ['/admin/scanner', ScanLine, 'Scanner'], ['/admin/settings', Settings, 'Paramètres'], ['/admin/settings', Settings, 'Paramètres']] as const
  return (<div className="mx-auto max-w-6xl px-4 py-6"><nav className="mb-6 flex flex-wrap items-center gap-2">
    {nav.map(([h, I, t]) => <Link key={h} href={h} className="btn-ghost"><I size={16} />{t}</Link>)}
    <form action={logout} className="ml-auto"><button className="btn-ghost"><LogOut size={16} />Déconnexion</button></form></nav>{children}</div>)
}
