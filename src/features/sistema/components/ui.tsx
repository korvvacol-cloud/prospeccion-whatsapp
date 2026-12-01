import { cn } from '@/shared/utils/cn'
import type { Analysis } from '../types/schemas'

export const TEMPERATURA: Record<Analysis['temperatura'], { label: string; cls: string; dot: string }> = {
  caliente: { label: 'Caliente', cls: 'bg-korva-coral/15 text-korva-coral', dot: 'bg-korva-coral' },
  tibio: { label: 'Tibio', cls: 'bg-amber-500/15 text-amber-700', dot: 'bg-amber-500' },
  frio: { label: 'Frío', cls: 'bg-sky-500/15 text-sky-700', dot: 'bg-sky-500' },
}

export const ETAPA: Record<Analysis['etapa'], string> = {
  descubrimiento: 'Descubrimiento',
  consideracion: 'Considerando',
  decision: 'Listo para decidir',
  agendado: 'Agendado',
  perdido: 'Perdido',
}

export const INTENCION: Record<Analysis['intencion'], string> = {
  agendar: 'Quiere agendar',
  precio: 'Pregunta precio',
  urgencia: 'Urgencia',
  comparando: 'Está comparando',
  objecion: 'Tiene una objeción',
  informacion: 'Pide información',
  otro: 'Otro',
}

export const PRIORIDAD: Record<Analysis['accion_equipo']['prioridad'], { label: string; cls: string }> = {
  ahora: { label: 'Ahora', cls: 'bg-korva-coral text-white' },
  hoy: { label: 'Hoy', cls: 'bg-korva-lime text-korva-olive9' },
  esta_semana: { label: 'Esta semana', cls: 'bg-korva-cream3 text-korva-olive' },
}

export const NIVEL: Record<'alta' | 'media' | 'baja', string> = { alta: 'Alta', media: 'Media', baja: 'Baja' }

export const money = (n: number, compact = true) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(n)

export function Logo({ className }: { className?: string }) {
  // Recorta la versión oscura del logotipo oficial (2400×1350)
  return (
    <span className={cn('relative block w-[104px] shrink-0 overflow-hidden', className)} style={{ aspectRatio: '1008 / 186' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/korva-logotipo.png"
        alt="KORVA"
        className="absolute max-w-none"
        style={{ width: '238.1%', top: '-348.4%', left: '-129.17%' }}
      />
    </span>
  )
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', className)}>
      {children}
    </span>
  )
}

export function ScoreRing({ value, size = 64 }: { value: number; size?: number }) {
  const r = 15.9
  const color = value >= 70 ? '#e2674a' : value >= 40 ? '#d4a017' : '#0ea5e9'
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={`Puntaje ${value} de 100`}>
      <svg viewBox="0 0 36 36" className="-rotate-90" width={size} height={size}>
        <circle cx="18" cy="18" r={r} fill="none" stroke="#e4dfcf" strokeWidth="3.2" />
        <circle
          cx="18" cy="18" r={r} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round"
          strokeDasharray={`${value} 100`} pathLength={100} style={{ transition: 'stroke-dasharray .8s ease' }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-lg font-extrabold text-korva-ink">{value}</span>
    </div>
  )
}

export function KButton({
  variant = 'primary',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'lime' | 'ghost' | 'soft' }) {
  const styles = {
    primary: 'bg-korva-olive text-korva-cream hover:bg-korva-olive7',
    lime: 'bg-korva-lime text-korva-olive9 hover:brightness-105',
    ghost: 'border border-korva-cream3 text-korva-olive hover:bg-korva-cream2',
    soft: 'bg-korva-cream2 text-korva-olive hover:bg-korva-cream3',
  }
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-korva-lime focus-visible:ring-offset-2',
        styles[variant],
        className
      )}
      {...props}
    />
  )
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-korva-cream3 bg-white', className)}>{children}</div>
}
