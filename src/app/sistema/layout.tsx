import type { Metadata, Viewport } from 'next'
import { Manrope } from 'next/font/google'

const manrope = Manrope({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-manrope' })

export const metadata: Metadata = {
  title: 'DentaFlow · Convierte cada mensaje en un paciente',
  description: 'Demo: responde, segmenta y te dice cómo cerrar cada paciente que escribe a tu clínica dental por WhatsApp.',
}

export const viewport: Viewport = { themeColor: '#0b2545' }

export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return <div className={manrope.variable}>{children}</div>
}
