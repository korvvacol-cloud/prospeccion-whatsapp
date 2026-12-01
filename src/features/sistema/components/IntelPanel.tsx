'use client'

import { useState } from 'react'
import { AlertTriangle, CalendarClock, Copy, Lightbulb, Phone, Target, Zap } from 'lucide-react'
import type { Conversacion } from '../store/workspace-store'
import { Badge, ETAPA, INTENCION, money, NIVEL, PRIORIDAD, ScoreRing, TEMPERATURA } from './ui'

function Dato({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-korva-cream px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-korva-muted">{label}</p>
      <p className="text-sm font-semibold text-korva-ink">{children}</p>
    </div>
  )
}

function Seccion({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-korva-olive5">{icon}{title}</h3>
      {children}
    </section>
  )
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1500) }).catch(() => undefined)}
      className="inline-flex items-center gap-1 text-[11px] font-semibold text-korva-olive5 hover:text-korva-olive"
    >
      <Copy size={11} /> {ok ? 'Copiado' : 'Copiar'}
    </button>
  )
}

export function IntelPanel({ conv }: { conv: Conversacion }) {
  const a = conv.analisis
  if (!a) {
    return (
      <div className="grid h-full place-items-center p-6 text-center text-sm text-korva-muted">
        {conv.estado === 'analizando' ? 'La IA está analizando la conversación…' : 'El análisis aparecerá aquí cuando llegue un mensaje.'}
      </div>
    )
  }
  const t = TEMPERATURA[a.temperatura]
  const p = PRIORIDAD[a.accion_equipo.prioridad]

  return (
    <div className="h-full space-y-5 overflow-y-auto p-4">
      <div className="flex items-center gap-4">
        <ScoreRing value={a.puntaje} />
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-korva-muted">Probabilidad de convertirse en paciente</p>
          <div className="flex flex-wrap gap-1">
            <Badge className={t.cls}>{t.label}</Badge>
            <Badge className="bg-korva-cream3 text-korva-olive">{ETAPA[a.etapa]}</Badge>
          </div>
          <p className="font-display text-lg font-extrabold text-korva-ink">{money(a.valor_estimado_cop)}</p>
        </div>
      </div>
      <p className="text-sm text-korva-ink">{a.resumen}</p>

      <div className="rounded-xl bg-korva-olive p-4 text-korva-cream">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-korva-lime"><Zap size={14} /> Qué hacer</p>
          <Badge className={p.cls}>{p.label}</Badge>
        </div>
        <p className="font-semibold">{a.accion_equipo.titulo}</p>
        <p className="mt-1 text-sm text-korva-cream/80">{a.accion_equipo.detalle}</p>
      </div>

      <Seccion icon={<Target size={13} />} title="Segmentación">
        <div className="grid grid-cols-2 gap-2">
          <Dato label="Intención">{INTENCION[a.intencion]}</Dato>
          <Dato label="Tratamiento">{a.tratamiento}</Dato>
          <Dato label="Urgencia">{NIVEL[a.urgencia]}</Dato>
          <Dato label="Sensible al precio">{NIVEL[a.sensibilidad_precio]}</Dato>
        </div>
        <ul className="space-y-1 text-xs text-korva-muted">
          {a.razones_puntaje.map((r) => <li key={r}>• {r}</li>)}
        </ul>
      </Seccion>

      <Seccion icon={<Lightbulb size={13} />} title="Cómo asegurar la venta">
        <ul className="space-y-2">
          {a.consejos_cierre.map((c) => <li key={c} className="rounded-lg bg-korva-lime/20 px-3 py-2 text-sm text-korva-ink">{c}</li>)}
        </ul>
        {a.objeciones.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {a.objeciones.map((o) => <Badge key={o} className="bg-amber-500/15 text-amber-800">Objeción: {o}</Badge>)}
          </div>
        )}
        <p className="flex gap-2 rounded-lg bg-korva-coral/10 px-3 py-2 text-xs text-korva-ink">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-korva-coral" /> {a.riesgo_perdida}
        </p>
      </Seccion>

      <Seccion icon={<CalendarClock size={13} />} title="Plan de seguimiento">
        <ol className="space-y-2">
          {a.seguimiento.map((s, i) => (
            <li key={`${s.cuando}-${i}`} className="rounded-lg border border-korva-cream3 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1 text-xs font-bold text-korva-olive">
                  {s.canal === 'llamada' && <Phone size={11} />}{s.cuando}
                </p>
                <CopyBtn text={s.mensaje} />
              </div>
              <p className="text-xs text-korva-muted">{s.objetivo}</p>
              <p className="mt-1 rounded-md bg-[#d9fdd3] px-2 py-1 text-xs text-korva-ink">{s.mensaje}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {a.etiquetas.length > 0 && (
        <div className="flex flex-wrap gap-1">{a.etiquetas.map((e) => <Badge key={e} className="bg-korva-cream2 text-korva-muted">#{e}</Badge>)}</div>
      )}
    </div>
  )
}
