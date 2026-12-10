// app/api/admin-access/route.ts
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key')
  const expected = process.env.ADMIN_ACCESS_KEY

  if (!expected || key !== expected) {
    return NextResponse.rewrite(new URL('/__not-found__', req.url))
  }

  const res = NextResponse.redirect(new URL('/admin/login', req.url))
  res.cookies.set('admin_gate', '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
  return res
}