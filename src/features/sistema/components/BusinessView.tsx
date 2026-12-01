'use client'

import { useMemo, useState } from 'react'
import { Brain, Loader2, Zap } from 'lucide-react'
import { sistemaApi } from '../services/sistema-api'
import { useWorkspace } from '../store/workspace-store'
import { computeBusinessMetrics, type Count } from '../utils/metrics'
import { Badge, Card, ETAPA, KButton, money, PRIORIDAD } from './ui'

function Kpi({ label, value, hint, dark }: { label: string; value: string | number; hint?: string; dark?: boolean }) {
  return (
    <Card className={dark ? 'border-korva-olive bg-korva-olive p-4 text-korva-cream' : 'p-4'}>
      <p className={`text-xs ${dark ? 'text-korva-cream/70' : 'text-korva-muted'}`}>{label}</p>
      <p className="mt-1 truncate font-display text-2xl font-extrabold">{value}</p>
      {hint && <p className={`text-xs ${dark ? 'text-korva-lime' : 'text-korva-olive5'}`}>{hint}</p>}
    </Card>
  )
}

function Bars({ items, format }: { items: (Count & { valor?: number })[]; format?: (n: number) => string }) {
  const max = Math.max(...items.map((i) => i.valor ?? i.value), 1)
  if (items.length === 0) return <p className="text-sm text-korva-muted">Aún sin datos.</p>
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-2"><span className="truncate">{i.label}</span><b>{format ? format(i.valor ?? i.value) : i.value}</b></div>
          <div className="h-2 rounded-full bg-korva-cream2"><div className="h-2 rounded-full bg-korva-olive transition-all" style={{ width: `${((i.valor ?? i.value) / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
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
      const m = computeBusinessMetrics(conversaciones)
      const metricas = { conversaciones: m.conversaciones, calientes: m.calientes, tibios: m.tibios, frios: m.frios, urgencias: m.urgencias, agendados: m.agendados, valor_potencial_cop: m.valorPotencial, valor_pronosticado_cop: m.valorPronosticado, puntaje_promedio: m.puntajePromedio }
      const casos = analizadas.slice(0, 40).map((c) => ({ resumen: c.analisis!.resumen.slice(0, 400), tratamiento: c.analisis!.tratamiento.slice(0, 80), temperatura: c.analisis!.temperatura, etapa: c.analisis!.etapa, objeciones: c.analisis!.objeciones.slice(0, 6).map((o) => o.slice(0, 120)), valor: c.analisis!.valor_estimado_cop }))
      setInforme(await sistemaApi.informe(perfil, metricas, casos))
      setEstado('idle')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
      setEstado('error')
    }
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><Brain size={20} className="text-korva-olive5" /> Informe estratégico de la IA</h2>
        <KButton onClick={generar} disabled={analizadas.length < 2 || estado === 'cargando'}>
          {estado === 'cargando' ? <><Loader2 size={15} className="animate-spin" /> Analizando el negocio…</> : informe ? 'Actualizar informe' : 'Generar informe'}
        </KButton>
      </div>
      {analizadas.length < 2 && <p className="mt-2 text-sm text-korva-muted">Necesitas al menos 2 conversaciones analizadas.</p>}
      {estado === 'error' && <p className="mt-2 text-sm text-korva-coral">{error}</p>}
      {informe && (
        <div className="mt-4 space-y-4 text-sm">
          <p className="rounded-xl bg-korva-lime/25 p-3 font-semibold text-korva-ink">{informe.mensaje_clave}</p>
          <p className="text-korva-ink">{informe.diagnostico}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {informe.oportunidades.map((o) => (
              <div key={o.titulo} className="rounded-xl border border-korva-cream3 p-3">
                <div className="flex items-center justify-between gap-2"><b>{o.titulo}</b><Badge className="bg-korva-cream3 text-korva-olive">Impacto {o.impacto}</Badge></div>
                <p className="mt-1 text-korva-muted">{o.detalle}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div><p className="mb-1 font-bold text-korva-coral">Riesgos</p><ul className="space-y-1">{informe.riesgos.map((r) => <li key={r}>• {r}</li>)}</ul></div>
            <div><p className="mb-1 font-bold text-korva-olive">Esta semana</p><ul className="space-y-1">{informe.acciones_semana.map((r) => <li key={r}>✓ {r}</li>)}</ul></div>
          </div>
        </div>
      )}
    </Card>
  )
}

export function BusinessView({ onOpen }: { onOpen: (id: string) => void }) {
  const conversaciones = useWorkspace((s) => s.conversaciones)
  const m = useMemo(() => computeBusinessMetrics(conversaciones), [conversaciones])

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi dark label="Ingresos pronosticados" value={money(m.valorPronosticado)} hint={`de ${money(m.valorPotencial)} en juego`} />
        <Kpi label="Pacientes calientes" value={m.calientes} hint={`${m.tibios} tibios · ${m.frios} fríos`} />
        <Kpi label="Probabilidad promedio" value={`${m.puntajePromedio}%`} hint={`${m.analizadas} conversaciones analizadas`} />
        <Kpi label="Respuestas de la IA" value={m.respuestasIA + m.respuestasEditadas} hint={`${m.respuestasEditadas} editadas por tu equipo`} />
      </div>

      <Card className="p-5">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold"><Zap size={18} className="text-korva-coral" /> Qué hacer hoy para vender más</h2>
        {m.acciones.length === 0 ? <p className="text-sm text-korva-muted">Cuando lleguen mensajes, aquí verás las acciones más importantes ordenadas por prioridad.</p> : (
          <ul className="divide-y divide-korva-cream3">
            {m.acciones.slice(0, 8).map((x) => (
              <li key={x.conversacion}>
                <button type="button" onClick={() => onOpen(x.conversacion)} className="flex w-full items-start gap-3 py-3 text-left hover:bg-korva-cream/60">
                  <Badge className={PRIORIDAD[x.accion.prioridad].cls}>{PRIORIDAD[x.accion.prioridad].label}</Badge>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{x.paciente}: {x.accion.titulo}</p><p className="text-xs text-korva-muted">{x.accion.detalle}</p></div>
                  <span className="font-display font-extrabold text-korva-olive">{x.puntaje}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card className="p-5"><h3 className="mb-3 font-bold">Embudo</h3><Bars items={m.porEtapa.map((e) => ({ ...e, label: ETAPA[e.label as keyof typeof ETAPA] }))} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold">Demanda por tratamiento</h3><Bars items={m.porTratamiento.slice(0, 6)} format={(n) => money(n)} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold">Objeciones que más se repiten</h3><Bars items={m.objeciones} /></Card>
      </div>

      <Informe />
    </div>
  )
}
