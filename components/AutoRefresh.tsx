'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
export default function AutoRefresh({ seconds = 15 }: { seconds?: number }) {
  const r = useRouter()
  useEffect(() => { const i = setInterval(() => r.refresh(), seconds * 1000); return () => clearInterval(i) }, [r, seconds])
  return null
}
