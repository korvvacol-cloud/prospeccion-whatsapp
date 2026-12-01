'use client'

import { useMemo, useState } from 'react'
import { Brain, Filter, Flame, Gauge, Loader2, MessageSquareText, ShieldAlert, Stethoscope, TrendingUp, Zap } from 'lucide-react'
import { sistemaApi } from '../services/sistema-api'
import { useWorkspace } from '../store/workspace-store'
import { computeBusinessMetrics, type Count } from '../utils/metrics'
import { Badge, Card, ETAPA, KButton, money, PRIORIDAD, PRODUCT_NAME } from './ui'

interface KpiProps {
  label: string
  value: string | number
  hint?: string
  icon: React.ReactNode
  dark?: boolean
}

function Kpi({ label, value, hint, icon, dark }: KpiProps) {
  if (dark) {
    return (
      <div className="relative animate-fade-up overflow-hidden rounded-2xl bg-gradient-to-br from-dent-navy via-dent-navy7 to-dent-blue p-4 text-white shadow-xl shadow-blue-900/25">
        <span className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-dent-accent/30 blur-2xl" />
        <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-dent-accent">{icon}</span>
        <p className="relative mt-3 text-xs text-sky-100/80">{label}</p>
        <p className="relative truncate font-display text-2xl font-extrabold md:text-3xl">{value}</p>
        {hint && <p className="relative text-xs text-dent-accent">{hint}</p>}
      </div>
    )
  }
  return (
    <Card className="animate-fade-up p-4">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-50 to-dent-bg2 text-dent-blue ring-1 ring-dent-line">{icon}</span>
      <p className="mt-3 text-xs text-dent-muted">{label}</p>
      <p className="truncate font-display text-2xl font-extrabold text-dent-ink md:text-3xl">{value}</p>
      {hint && <p className="text-xs text-dent-blue">{hint}</p>}
    </Card>
  )
}

function Bars({ items, format }: { items: (Count & { valor?: number })[]; format?: (n: number) => string }) {
  const max = Math.max(...items.map((i) => i.valor ?? i.value), 1)
  if (items.length === 0) return <p className="text-sm text-dent-muted">Aún sin datos.</p>
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-2">
            <span className="truncate text-dent-ink">{i.label}</span>
            <b className="text-dent-navy">{format ? format(i.valor ?? i.value) : i.value}</b>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-dent-bg2">
            <div className="h-full rounded-full bg-gradient-to-r from-dent-accent to-dent-blue transition-all duration-700" style={{ width: `${((i.valor ?? i.value) / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function Titulo({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <h3 className="mb-4 flex items-center gap-2 font-display font-extrabold text-dent-ink">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-dent-bg2 text-dent-blue">{icon}</span>
      {children}
    </h3>
  )
}

function Informe() {
  const { perfil, conversaciones, informe, setInforme } = useWorkspace()
  const [estado, setEstado] = useState<'idle' | 'cargando' | 'error'>('idle')
  const [error, setError] = useState('')
  const analizadas = conversaciones.filter((c) => c.analisis)

  const generar = async () => {
    setEstado('cargando')
    try {
      setInforme(await sistemaApi.informe(perfil, conversaciones))
      setEstado('idle')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
      setEstado('error')
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden bg-gradient-to-r from-dent-navy via-dent-navy7 to-dent-blue px-5 py-4 text-white">
        <span className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-dent-accent/25 blur-3xl" />
        <div className="relative">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><Brain size={20} className="text-dent-accent" /> Informe estratégico</h2>
          <p className="text-xs text-sky-100/80">{PRODUCT_NAME} lee todas tus conversaciones y te dice dónde está el dinero.</p>
        </div>
        <KButton variant="lime" className="relative" onClick={generar} disabled={analizadas.length < 2 || estado === 'cargando'}>
          {estado === 'cargando' ? <><Loader2 size={15} className="animate-spin" /> Analizando el negocio…</> : informe ? 'Actualizar informe' : 'Generar informe'}
        </KButton>
      </div>
      <div className="p-5">
        {analizadas.length < 2 && <p className="text-sm text-dent-muted">Necesitas al menos 2 conversaciones analizadas.</p>}
        {estado === 'error' && <p className="mt-2 text-sm text-dent-coral">{error}</p>}
        {informe && (
          <div className="animate-fade-up space-y-4 text-sm">
            <p className="rounded-xl bg-gradient-to-r from-sky-50 to-dent-bg2 p-4 font-semibold text-dent-navy ring-1 ring-sky-100">{informe.mensaje_clave}</p>
            <p className="leading-relaxed text-dent-ink">{informe.diagnostico}</p>
            <div className="grid gap-3 md:grid-cols-2">
              {informe.oportunidades.map((o) => (
                <div key={o.titulo} className="rounded-xl border border-dent-line bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <b className="text-dent-ink">{o.titulo}</b>
                    <Badge className="bg-gradient-to-r from-dent-accent to-dent-blue text-white">Impacto {o.impacto}</Badge>
                  </div>
                  <p className="mt-1 text-dent-muted">{o.detalle}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-dent-coral/5 p-3 ring-1 ring-dent-coral/20">
                <p className="mb-2 flex items-center gap-1.5 font-bold text-dent-coral"><ShieldAlert size={15} /> Riesgos</p>
                <ul className="space-y-1 text-dent-ink">{informe.riesgos.map((r) => <li key={r}>• {r}</li>)}</ul>
              </div>
              <div className="rounded-xl bg-sky-50 p-3 ring-1 ring-sky-100">
                <p className="mb-2 flex items-center gap-1.5 font-bold text-dent-navy"><TrendingUp size={15} /> Esta semana</p>
                <ul className="space-y-1 text-dent-ink">{informe.acciones_semana.map((r) => <li key={r}><span className="text-dent-blue">✓</span> {r}</li>)}</ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

export function BusinessView({ onOpen }: { onOpen: (id: string) => void }) {
  const conversaciones = useWorkspace((s) => s.conversaciones)
  const m = useMemo(() => computeBusinessMetrics(conversaciones), [conversaciones])

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi dark icon={<TrendingUp size={18} />} label="Ingresos pronosticados" value={money(m.valorPronosticado)} hint={`de ${money(m.valorPotencial)} en juego`} />
        <Kpi icon={<Flame size={18} />} label="Pacientes calientes" value={m.calientes} hint={`${m.tibios} tibios · ${m.frios} fríos`} />
        <Kpi icon={<Gauge size={18} />} label="Probabilidad promedio" value={`${m.puntajePromedio}%`} hint={`${m.analizadas} conversaciones analizadas`} />
        <Kpi icon={<MessageSquareText size={18} />} label={`Respuestas de ${PRODUCT_NAME}`} value={m.respuestasIA + m.respuestasEditadas} hint={`${m.respuestasEditadas} editadas por tu equipo`} />
      </div>

      <Card className="p-5">
        <Titulo icon={<Zap size={15} />}>Qué hacer hoy para vender más</Titulo>
        {m.acciones.length === 0 ? <p className="text-sm text-dent-muted">Cuando lleguen mensajes, aquí verás las acciones más importantes ordenadas por prioridad.</p> : (
          <ul className="space-y-2">
            {m.acciones.slice(0, 8).map((x) => (
              <li key={x.conversacion}>
                <button type="button" onClick={() => onOpen(x.conversacion)}
                  className="flex w-full items-start gap-3 rounded-xl border border-dent-line/70 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-dent-accent/50 hover:shadow-[0_8px_24px_-12px_rgba(31,111,214,.45)]">
                  <Badge className={PRIORIDAD[x.accion.prioridad].cls}>{PRIORIDAD[x.accion.prioridad].label}</Badge>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-dent-ink">{x.paciente}: {x.accion.titulo}</p>
                    <p className="text-xs text-dent-muted">{x.accion.detalle}</p>
                  </div>
                  <span className="rounded-full bg-gradient-to-r from-dent-accent to-dent-blue px-2 py-0.5 font-display text-xs font-extrabold text-white">{x.puntaje}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5"><Titulo icon={<Filter size={15} />}>Embudo</Titulo><Bars items={m.porEtapa.map((e) => ({ ...e, label: ETAPA[e.label as keyof typeof ETAPA] }))} /></Card>
        <Card className="p-5"><Titulo icon={<Stethoscope size={15} />}>Demanda por tratamiento</Titulo><Bars items={m.porTratamiento.slice(0, 6)} format={(n) => money(n)} /></Card>
        <Card className="p-5"><Titulo icon={<ShieldAlert size={15} />}>Objeciones frecuentes</Titulo><Bars items={m.objeciones} /></Card>
      </div>

      <Informe />
    </div>
  )
}
