'use client'
import { Download } from 'lucide-react'
export default function TicketPdf(p: { festival: string; name: string; code: string; category: string; date: string; qr: string }) {
  async function dl() {
    const { jsPDF } = await import('jspdf')
    const d = new jsPDF({ unit: 'mm', format: 'a5' })
    d.setFillColor(22, 34, 79); d.rect(0, 0, 148, 40, 'F')
    d.setTextColor(255); d.setFontSize(22); d.text(p.festival, 14, 24)
    d.setTextColor(22, 34, 79); d.setFontSize(12); d.text('Participant', 14, 56); d.setFontSize(18); d.text(p.name, 14, 64)
    d.setFontSize(12); d.text('Catégorie : ' + p.category, 14, 76); d.text('Date : ' + p.date, 14, 84); d.text('Ticket : ' + p.code, 14, 92)
    d.addImage(p.qr, 'PNG', 39, 104, 70, 70)
    d.setFontSize(9); d.text('Présentez ce QR Code à l\'entrée. Usage unique.', 74, 184, { align: 'center' })
    d.save(`ticket-${p.code}.pdf`)
  }
  return <button onClick={dl} className="btn"><Download size={18} />Télécharger le ticket (PDF)</button>
}
