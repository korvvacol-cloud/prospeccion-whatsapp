'use client'

import { useEffect, useState } from 'react'
import { Bot, Check, MessageCircleReply, RefreshCw, Send } from 'lucide-react'
import { useCiclo } from '../hooks/useCiclo'
import { useWorkspace, type Conversacion } from '../store/workspace-store'
import { KButton } from './ui'

const PASOS = ['Leyendo el mensaje', 'Segmentando al paciente', 'Calculando probabilidad de compra', 'Diseñando la estrategia de cierre', 'Redactando la respuesta']

/** Animación de los pasos mientras la IA trabaja */
function Pensando({ texto }: { texto?: string }) {
  const [paso, setPaso] = useState(0)
  useEffect(() => {
    // El análisis de la demo dura ~2,6 s: se muestran los 5 pasos en ese tiempo
    const t = setInterval(() => setPaso((p) => Math.min(p + 1, PASOS.length - 1)), 520)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-dent-navy via-dent-navy7 to-dent-blue p-4 text-white shadow-lg shadow-blue-900/20">
      <span className="pointer-events-none absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,.12)_50%,transparent_70%)] bg-[length:200%_100%]" />
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10"><Bot size={19} className="animate-pulse text-dent-accent" /></span>
      <div className="relative min-w-0">
        <p className="text-sm font-semibold">{texto ?? PASOS[paso]}…</p>
        {!texto && (
          <div className="mt-2 flex gap-1">
            {PASOS.map((p, i) => (
              <span key={p} className={`h-1 w-8 rounded-full transition-colors duration-300 ${i <= paso ? 'bg-dent-accent' : 'bg-white/20'}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function CopilotBox({ conv }: { conv: Conversacion }) {
  const { enviar, analizar, simularRespuesta } = useCiclo()
  const actualizar = useWorkspace((s) => s.actualizar)
  const modoAutomatico = useWorkspace((s) => s.modoAutomatico)
  const ultimo = conv.mensajes[conv.mensajes.length - 1]
  const esperandoPaciente = ultimo?.autor === 'clinica'

  if (conv.estado === 'analizando') return <Pensando />
  if (conv.estado === 'simulando') return <Pensando texto={`${conv.paciente} está escribiendo`} />

  if (conv.estado === 'error') {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dent-coral/40 bg-dent-coral/5 p-3 text-sm">
        <span className="flex-1 text-dent-coral">{conv.error}</span>
        <KButton variant="ghost" onClick={() => (esperandoPaciente ? simularRespuesta(conv.id) : analizar(conv.id))}>
          <RefreshCw size={14} /> Reintentar
        </KButton>
      </div>
    )
  }

  if (esperandoPaciente) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-dent-bg2 p-3 text-sm text-dent-muted">
        <Check size={16} className="text-dent-accent7" />
        <span className="flex-1">
          {ultimo.via === 'ia' && modoAutomatico ? 'La IA respondió automáticamente.' : 'Respuesta enviada.'} Esperando al paciente.
        </span>
        <KButton variant="primary" onClick={() => simularRespuesta(conv.id)}>
          <MessageCircleReply size={16} /> Simular respuesta del paciente
        </KButton>
      </div>
    )
  }

  if (!conv.analisis) return null

  return (
    <div className="animate-fade-up space-y-2 rounded-2xl bg-white p-3 shadow-[0_10px_30px_-14px_rgba(31,111,214,.55)] ring-2 ring-dent-accent/60">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-dent-accent to-dent-blue px-2.5 py-0.5 font-semibold text-white">
          <Bot size={12} /> Respuesta sugerida
        </span>
        <span className="text-dent-muted">Objetivo: {conv.analisis.respuesta.objetivo}</span>
      </div>
      <textarea
        aria-label="Respuesta para el paciente"
        value={conv.borrador}
        onChange={(e) => actualizar(conv.id, { borrador: e.target.value })}
        rows={4}
        maxLength={1200}
        className="w-full resize-y rounded-xl border border-dent-line bg-dent-bg p-3 text-sm leading-relaxed text-dent-ink outline-none transition focus:border-dent-accent focus:ring-4 focus:ring-dent-accent/15"
      />
      <p className="text-[11px] text-dent-muted">Técnica: {conv.analisis.respuesta.tecnica}</p>
      <div className="flex flex-wrap gap-2">
        <KButton variant="lime" onClick={() => enviar(conv.id, conv.borrador)} disabled={!conv.borrador.trim()}>
          <Send size={15} /> Aprobar y enviar
        </KButton>
        <KButton variant="ghost" onClick={() => analizar(conv.id)}>
          <RefreshCw size={14} /> Regenerar
        </KButton>
      </div>
    </div>
  )
}
