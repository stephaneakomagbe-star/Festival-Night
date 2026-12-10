import { NextResponse } from 'next/server'
import { db } from '@/lib/supabase'
import { getAdmin } from '@/lib/auth'
export async function POST(req: Request) {
  const a = await getAdmin()
  if (!a) return NextResponse.json({ result: 'unauthorized' }, { status: 401 })
  const { token } = await req.json().catch(() => ({ token: '' }))
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return NextResponse.json({ result: 'invalid' })
  const { data, error } = await db().rpc('scan_ticket', { p_token: token, p_admin: a.id })
  return NextResponse.json(error ? { result: 'error' } : data)
}
