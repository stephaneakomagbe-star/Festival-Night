import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
// Client service role : serveur uniquement, après vérification des droits
export const db = () => createClient(URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
export const sessionClient = () => {
  const c = cookies()
  return createServerClient(URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: {
    getAll: () => c.getAll(),
    setAll: (l: any[]) => { try { l.forEach(({ name, value, options }) => c.set(name, value, options)) } catch {} } } })
}
export const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? v[0] ?? null : v)
