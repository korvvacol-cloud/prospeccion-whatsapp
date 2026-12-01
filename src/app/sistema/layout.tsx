import type { Metadata } from 'next'
import { Manrope } from 'next/font/google'

const manrope = Manrope({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-manrope' })

export const metadata: Metadata = {
  title: 'KORVA · Sistema de conversión para clínicas (beta)',
  description: 'La IA responde, segmenta y te dice cómo cerrar cada paciente que escribe por WhatsApp.',
}

export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return <div className={manrope.variable}>{children}</div>
}
