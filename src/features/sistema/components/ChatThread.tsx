'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCheck, Pencil, SendHorizontal, Sparkles } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useCiclo } from '../hooks/useCiclo'
import type { Conversacion } from '../store/workspace-store'
import { CopilotBox } from './CopilotBox'
import { Avatar, TEMPERATURA } from './ui'

const hora = (at: number) => new Date(at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })

/** Permite al usuario de la demo escribir el siguiente mensaje del paciente */
function ComposerPaciente({ conv }: { conv: Conversacion }) {
  const { recibir } = useCiclo()
  const [texto, setTexto] = useState('')
  const ocupado = conv.estado === 'analizando' || conv.estado === 'simulando'
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!texto.trim() || ocupado) return
        recibir(conv.id, texto)
        setTexto('')
      }}
    >
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        maxLength={1200}
        disabled={ocupado}
        placeholder={`Escribe como ${conv.paciente}…`}
        aria-label="Mensaje del paciente"
        className="min-w-0 flex-1 rounded-full border border-dent-line bg-white px-4 py-2.5 text-sm shadow-inner outline-none transition focus:border-dent-accent focus:ring-4 focus:ring-dent-accent/15"
      />
      <button type="submit" disabled={ocupado || !texto.trim()} aria-label="Enviar como paciente"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-dent-accent to-dent-blue text-white shadow-md shadow-sky-500/30 transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100">
        <SendHorizontal size={17} />
      </button>
    </form>
  )
}

export function ChatThread({ conv }: { conv: Conversacion }) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // En navegadores nuevos scrollIntoView devuelve una Promise: no debe ser el retorno del efecto
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [conv.mensajes.length, conv.estado])
  const t = conv.analisis ? TEMPERATURA[conv.analisis.temperatura] : null

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-dent-line bg-white/90 px-4 py-3 backdrop-blur">
        <Avatar name={conv.paciente} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-dent-ink">{conv.paciente}</p>
          <p className="flex items-center gap-1.5 text-xs text-dent-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> WhatsApp · {conv.persona ? 'paciente de prueba' : 'escrito por ti'}
          </p>
        </div>
        {t && <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', t.cls)}>{t.label}</span>}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#eef5fc] bg-[radial-gradient(rgba(31,111,214,.08)_1px,transparent_1px)] [background-size:18px_18px] px-4 py-5">
        {conv.mensajes.map((m) => (
          <div key={m.id} className={cn('flex animate-fade-up', m.autor === 'clinica' ? 'justify-end' : 'justify-start')}>
            <div className={cn(
              'max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm',
              m.autor === 'clinica'
                ? 'rounded-tr-md bg-gradient-to-br from-dent-blue to-dent-navy7 text-white shadow-blue-700/20'
                : 'rounded-tl-md bg-white text-dent-ink ring-1 ring-dent-line/60'
            )}>
              {m.texto}
              <span className={cn('mt-1 flex items-center justify-end gap-1 text-[10px]', m.autor === 'clinica' ? 'text-sky-100/80' : 'text-dent-muted')}>
                {m.via === 'ia' && <><Sparkles size={10} /> {`DentaFlow ·`}</>}
                {m.via === 'editado' && <><Pencil size={10} /> editado ·</>}
                {hora(m.at)}
                {m.autor === 'clinica' && <CheckCheck size={12} />}
              </span>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <div className="space-y-3 border-t border-dent-line bg-white/80 p-3 backdrop-blur">
        <CopilotBox conv={conv} />
        <ComposerPaciente conv={conv} />
      </div>
    </div>
  )
}
