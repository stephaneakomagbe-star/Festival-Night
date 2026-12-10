'use client'
import { useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { LogIn } from 'lucide-react'
import { logLogin } from '../actions'
export default function Login() {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('')
    const f = new FormData(e.currentTarget)
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    if (error) { setErr('Identifiants incorrects ou trop de tentatives.'); setBusy(false) } else { await logLogin(); window.location.href = '/admin' }
  }
  return (<main className="mx-auto max-w-sm px-4 py-16"><form onSubmit={go} className="card space-y-4">
    <h1 className="text-2xl font-bold">Espace organisateur</h1>
    {err && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{err}</p>}
    <div><label className="lbl" htmlFor="e">E-mail</label><input id="e" name="email" type="email" required autoComplete="username" className="input" /></div>
    <div><label className="lbl" htmlFor="p">Mot de passe</label><input id="p" name="password" type="password" required autoComplete="current-password" className="input" /></div>
    <button disabled={busy} className="btn w-full"><LogIn size={18} />{busy ? 'Connexion...' : 'Se connecter'}</button></form></main>)
}
