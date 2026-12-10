'use client'
import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
const MSG: Record<string, [string, string]> = { ok: ['ACCÈS AUTORISÉ', 'bg-green-600'], already_used: ['TICKET DÉJÀ UTILISÉ', 'bg-red-600'], invalid: ['TICKET INVALIDE', 'bg-red-600'], denied: ['ACCÈS REFUSÉ', 'bg-red-600'], error: ['ERREUR, RÉESSAYEZ', 'bg-amber-600'], unauthorized: ['SESSION EXPIRÉE', 'bg-amber-600'] }
function beep(ok: boolean) { try { const c = new AudioContext(), o = c.createOscillator(); o.frequency.value = ok ? 880 : 220; o.connect(c.destination); o.start(); o.stop(c.currentTime + (ok ? 0.15 : 0.5)) } catch {} }
export default function Scanner() {
  const [res, setRes] = useState<any>(null), [err, setErr] = useState(''), busy = useRef(false)
  useEffect(() => {
    const qr = new Html5Qrcode('reader'); let started = false
    qr.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, async (text) => {
      if (busy.current) return; busy.current = true
      const r = await fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: text }) }).then(x => x.json()).catch(() => ({ result: 'error' }))
      setRes(r); beep(r.result === 'ok'); setTimeout(() => { busy.current = false }, 2500)
    }, () => {}).then(() => { started = true }).catch(() => setErr('Caméra inaccessible : autorisez son utilisation.'))
    return () => { if (started) qr.stop().catch(() => {}) }
  }, [])
  const m = res && (MSG[res.result] ?? MSG.error)
  return (<div className="mx-auto max-w-md space-y-4"><div id="reader" className="overflow-hidden rounded-2xl bg-black" />{err && <p role="alert" className="text-red-700">{err}</p>}
    {m && <div role="status" className={`${m[1]} rounded-2xl p-5 text-center text-white`}><p className="text-2xl font-extrabold">{m[0]}</p>
      {res.name && <p className="mt-1 text-lg">{res.name} · {res.category}</p>}{res.used_at && <p>Premier passage : {new Date(res.used_at).toLocaleString('fr-FR')}</p>}</div>}</div>)
}
