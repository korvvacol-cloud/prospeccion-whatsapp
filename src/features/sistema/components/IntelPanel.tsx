'use client'

import { useState } from 'react'
import { AlertTriangle, CalendarClock, Copy, Lightbulb, Phone, Target, Zap } from 'lucide-react'
import type { Conversacion } from '../store/workspace-store'
import { Badge, ETAPA, INTENCION, money, NIVEL, PRIORIDAD, ScoreRing, TEMPERATURA } from './ui'

function Dato({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-dent-line">
      <p className="text-[10px] uppercase tracking-wide text-dent-muted">{label}</p>
      <p className="text-sm font-semibold text-dent-ink">{children}</p>
    </div>
  )
}

function Seccion({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-dent-blue">{icon}{title}</h3>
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
      className="inline-flex items-center gap-1 text-[11px] font-semibold text-dent-blue hover:text-dent-navy"
    >
      <Copy size={11} /> {ok ? 'Copiado' : 'Copiar'}
    </button>
  )
}

export function IntelPanel({ conv }: { conv: Conversacion }) {
  const a = conv.analisis
  if (!a) {
    return (
      <div className="grid h-full place-items-center p-6 text-center text-sm text-dent-muted">
        {conv.estado === 'analizando' ? 'Analizando la conversación…' : 'El análisis aparecerá aquí cuando llegue un mensaje.'}
      </div>
    )
  }
  const t = TEMPERATURA[a.temperatura]
  const p = PRIORIDAD[a.accion_equipo.prioridad]

  return (
    <div key={a.resumen + a.puntaje} className="h-full animate-fade-up space-y-5 overflow-y-auto p-4">
      <div className="rounded-2xl bg-gradient-to-br from-white to-dent-bg2 p-4 ring-1 ring-dent-line">
        <div className="flex items-center gap-4">
          <ScoreRing value={a.puntaje} />
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-dent-muted">Probabilidad de compra</p>
            <div className="flex flex-wrap gap-1">
              <Badge className={t.cls}>{t.label}</Badge>
              <Badge className="bg-white text-dent-navy7 ring-1 ring-dent-line">{ETAPA[a.etapa]}</Badge>
            </div>
            <p className="font-display text-xl font-extrabold text-dent-ink">
              {money(a.valor_estimado_cop)} <span className="text-xs font-semibold text-dent-muted">valor estimado</span>
            </p>
          </div>
        </div>
        <p className="mt-3 border-t border-dent-line pt-3 text-sm leading-relaxed text-dent-ink">{a.resumen}</p>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-dent-navy via-dent-navy7 to-dent-blue p-4 text-white shadow-lg shadow-blue-900/25">
        <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-dent-accent/30 blur-2xl" />
        <div className="relative mb-1 flex items-center justify-between gap-2">
          <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-dent-accent"><Zap size={14} /> Qué hacer para cerrar</p>
          <Badge className={p.cls}>{p.label}</Badge>
        </div>
        <p className="relative font-display text-base font-extrabold">{a.accion_equipo.titulo}</p>
        <p className="relative mt-1 text-sm leading-relaxed text-sky-100/90">{a.accion_equipo.detalle}</p>
      </div>

      <Seccion icon={<Target size={13} />} title="Segmentación">
        <div className="grid grid-cols-2 gap-2">
          <Dato label="Intención">{INTENCION[a.intencion]}</Dato>
          <Dato label="Tratamiento">{a.tratamiento}</Dato>
          <Dato label="Urgencia">{NIVEL[a.urgencia]}</Dato>
          <Dato label="Sensible al precio">{NIVEL[a.sensibilidad_precio]}</Dato>
        </div>
        <ul className="space-y-1 text-xs text-dent-muted">
          {a.razones_puntaje.map((r) => <li key={r}>• {r}</li>)}
        </ul>
      </Seccion>

      <Seccion icon={<Lightbulb size={13} />} title="Cómo asegurar la venta">
        <ul className="space-y-2">
          {a.consejos_cierre.map((c) => <li key={c} className="flex gap-2 rounded-xl bg-gradient-to-r from-sky-50 to-white px-3 py-2 text-sm text-dent-ink ring-1 ring-sky-100"><span className="text-dent-blue">✓</span>{c}</li>)}
        </ul>
        {a.objeciones.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {a.objeciones.map((o) => <Badge key={o} className="bg-amber-500/15 text-amber-800">Objeción: {o}</Badge>)}
          </div>
        )}
        <p className="flex gap-2 rounded-lg bg-dent-coral/10 px-3 py-2 text-xs text-dent-ink">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-dent-coral" /> {a.riesgo_perdida}
        </p>
      </Seccion>

      <Seccion icon={<CalendarClock size={13} />} title="Plan de seguimiento">
        <ol className="space-y-2">
          {a.seguimiento.map((s, i) => (
            <li key={`${s.cuando}-${i}`} className="rounded-xl border border-dent-line bg-white p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1 text-xs font-bold text-dent-navy">
                  {s.canal === 'llamada' && <Phone size={11} />}{s.cuando}
                </p>
                <CopyBtn text={s.mensaje} />
              </div>
              <p className="text-xs text-dent-muted">{s.objetivo}</p>
              <p className="mt-1.5 rounded-lg rounded-tr-sm bg-gradient-to-br from-dent-blue to-dent-navy7 px-2.5 py-1.5 text-xs text-white">{s.mensaje}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {a.etiquetas.length > 0 && (
        <div className="flex flex-wrap gap-1">{a.etiquetas.map((e) => <Badge key={e} className="bg-dent-bg2 text-dent-muted">#{e}</Badge>)}</div>
      )}
    </div>
  )
}
