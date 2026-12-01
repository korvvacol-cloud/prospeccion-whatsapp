import { cn } from '@/shared/utils/cn'
import type { Analysis } from '../types/schemas'

/** Nombre del producto de la demo (cámbialo aquí si quieres otro) */
export const PRODUCT_NAME = 'DentaFlow'

export const TEMPERATURA: Record<Analysis['temperatura'], { label: string; cls: string; dot: string; ring: string }> = {
  caliente: { label: 'Caliente', cls: 'bg-dent-coral/12 text-dent-coral ring-1 ring-dent-coral/25', dot: 'bg-dent-coral', ring: 'from-rose-400 to-dent-coral' },
  tibio: { label: 'Tibio', cls: 'bg-amber-400/15 text-amber-700 ring-1 ring-amber-400/30', dot: 'bg-amber-400', ring: 'from-amber-300 to-amber-500' },
  frio: { label: 'Frío', cls: 'bg-sky-400/15 text-sky-700 ring-1 ring-sky-400/30', dot: 'bg-sky-400', ring: 'from-sky-300 to-sky-500' },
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
  ahora: { label: 'Ahora', cls: 'bg-gradient-to-r from-rose-500 to-dent-coral text-white shadow-sm shadow-rose-500/30' },
  hoy: { label: 'Hoy', cls: 'bg-gradient-to-r from-dent-accent to-dent-blue text-white shadow-sm shadow-sky-500/30' },
  esta_semana: { label: 'Esta semana', cls: 'bg-dent-bg2 text-dent-navy7 ring-1 ring-dent-line' },
}

export const NIVEL: Record<'alta' | 'media' | 'baja', string> = { alta: 'Alta', media: 'Media', baja: 'Baja' }

export const money = (n: number, compact = true) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(n)

/** Diente estilizado (SVG propio) */
export function ToothIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7.2 3.2c1.6 0 2.9.8 4.8.8s3.2-.8 4.8-.8c2.6 0 4.2 2.3 4.2 5 0 2.6-1.1 4.3-1.7 6.3-.6 2.1-.9 6.3-2.9 6.3-1.9 0-1.9-4.8-4.4-4.8s-2.5 4.8-4.4 4.8c-2 0-2.3-4.2-2.9-6.3C3.1 12.5 2 10.8 2 8.2c0-2.7 2.6-5 5.2-5Z"
        fill="currentColor"
      />
      <path d="M9 7.5c1 .4 2 .6 3 .6" stroke="white" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-dent-accent via-dent-blue to-dent-navy7 text-white shadow-lg shadow-sky-500/30">
        <ToothIcon className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight text-dent-navy">
          Denta<span className="bg-gradient-to-r from-dent-blue to-dent-accent bg-clip-text text-transparent">Flow</span>
        </span>
      )}
    </span>
  )
}

const AVATAR = [
  'from-sky-400 to-blue-600', 'from-cyan-400 to-teal-600', 'from-indigo-400 to-blue-700',
  'from-violet-400 to-indigo-600', 'from-blue-400 to-sky-700', 'from-teal-400 to-cyan-700',
]

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  const hue = AVATAR[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR.length]
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-display font-bold text-white shadow-md', hue)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials || '?'}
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

export function ScoreRing({ value, size = 76 }: { value: number; size?: number }) {
  const r = 15.9
  const [from, to] = value >= 70 ? ['#fb7185', '#f0616d'] : value >= 40 ? ['#fcd34d', '#f59e0b'] : ['#7dd3fc', '#0ea5e9']
  const id = `ring-${value}`
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={`Puntaje ${value} de 100`}>
      <svg viewBox="0 0 36 36" className="-rotate-90 drop-shadow-sm" width={size} height={size}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r={r} fill="white" stroke="#e9f2fc" strokeWidth="3.4" />
        <circle
          cx="18" cy="18" r={r} fill="none" stroke={`url(#${id})`} strokeWidth="3.4" strokeLinecap="round"
          strokeDasharray={`${value} 100`} pathLength={100} style={{ transition: 'stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)' }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-center leading-none">
        <span className="font-display text-xl font-extrabold text-dent-ink">{value}</span>
      </span>
    </div>
  )
}

export function KButton({
  variant = 'primary',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'lime' | 'ghost' | 'soft' }) {
  const styles = {
    primary: 'bg-gradient-to-r from-dent-blue to-dent-navy7 text-white shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30',
    lime: 'bg-gradient-to-r from-dent-accent to-dent-blue text-white shadow-md shadow-sky-500/30 hover:shadow-lg hover:shadow-sky-500/40',
    ghost: 'border border-dent-line bg-white text-dent-navy7 hover:border-dent-accent/60 hover:bg-dent-bg',
    soft: 'bg-dent-bg2 text-dent-navy7 hover:bg-dent-line',
  }
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dent-accent focus-visible:ring-offset-2',
        styles[variant],
        className
      )}
      {...props}
    />
  )
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-2xl border border-dent-line/80 bg-white shadow-[0_1px_2px_rgba(13,27,46,.04),0_8px_24px_-12px_rgba(31,111,214,.18)]', className)}>
      {children}
    </div>
  )
}
