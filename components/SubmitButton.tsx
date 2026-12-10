'use client'
import { useFormStatus } from 'react-dom'
export default function SubmitButton({ children, confirm, className = 'btn', pendingText = 'Envoi en cours...' }: { children: React.ReactNode; confirm?: string; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus()
  return <button type="submit" disabled={pending} className={className} onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault() }}>{pending ? pendingText : children}</button>
}
