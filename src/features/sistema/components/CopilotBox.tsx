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
    const t = setInterval(() => setPaso((p) => Math.min(p + 1, PASOS.length - 1)), 1600)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="flex items-center gap-3 rounded-xl bg-korva-olive p-4 text-korva-cream">
      <Bot size={20} className="shrink-0 animate-pulse text-korva-lime" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{texto ?? PASOS[paso]}…</p>
        {!texto && (
          <div className="mt-2 flex gap-1">
            {PASOS.map((p, i) => (
              <span key={p} className={`h-1 w-8 rounded-full ${i <= paso ? 'bg-korva-lime' : 'bg-white/20'}`} />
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
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-korva-coral/40 bg-korva-coral/5 p-3 text-sm">
        <span className="flex-1 text-korva-coral">{conv.error}</span>
        <KButton variant="ghost" onClick={() => (esperandoPaciente ? simularRespuesta(conv.id) : analizar(conv.id))}>
          <RefreshCw size={14} /> Reintentar
        </KButton>
      </div>
    )
  }

  if (esperandoPaciente) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-korva-cream2 p-3 text-sm text-korva-muted">
        <Check size={16} className="text-korva-lime7" />
        <span className="flex-1">
          {ultimo.via === 'ia' && modoAutomatico ? 'La IA respondió automáticamente.' : 'Respuesta enviada.'} Esperando al paciente.
        </span>
        {conv.persona && (
          <KButton variant="primary" onClick={() => simularRespuesta(conv.id)}>
            <MessageCircleReply size={16} /> Simular respuesta del paciente
          </KButton>
        )}
      </div>
    )
  }

  if (!conv.analisis) return null

  return (
    <div className="space-y-2 rounded-xl border-2 border-korva-lime bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-korva-olive px-2 py-0.5 font-semibold text-korva-lime">
          <Bot size={12} /> Respuesta sugerida por la IA
        </span>
        <span className="text-korva-muted">Objetivo: {conv.analisis.respuesta.objetivo}</span>
      </div>
      <textarea
        aria-label="Respuesta para el paciente"
        value={conv.borrador}
        onChange={(e) => actualizar(conv.id, { borrador: e.target.value })}
        rows={4}
        maxLength={1200}
        className="w-full resize-y rounded-lg border border-korva-cream3 bg-korva-cream p-3 text-sm text-korva-ink outline-none focus:border-korva-olive5"
      />
      <p className="text-[11px] text-korva-muted">Técnica: {conv.analisis.respuesta.tecnica}</p>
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
