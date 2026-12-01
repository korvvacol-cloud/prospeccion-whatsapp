'use client'

import { useEffect, useRef, useState } from 'react'
import { Bot, Pencil, UserRound } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useCiclo } from '../hooks/useCiclo'
import type { Conversacion } from '../store/workspace-store'
import { CopilotBox } from './CopilotBox'

const hora = (at: number) => new Date(at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })

/** Permite al usuario de la demo escribir el siguiente mensaje del paciente */
function ComposerPaciente({ conv }: { conv: Conversacion }) {
  const { recibir } = useCiclo()
  const [texto, setTexto] = useState('')
  const ocupado = conv.estado === 'analizando' || conv.estado === 'simulando'
  return (
    <form
      className="flex gap-2"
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
        className="min-w-0 flex-1 rounded-full border border-korva-cream3 bg-white px-4 py-2 text-sm outline-none focus:border-korva-olive5"
      />
      <button type="submit" disabled={ocupado || !texto.trim()}
        className="rounded-full bg-[#00a884] px-4 text-sm font-semibold text-white disabled:opacity-40">
        Enviar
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

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-korva-cream3 bg-white px-4 py-3">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-korva-cream3 text-korva-olive"><UserRound size={18} /></div>
        <div>
          <p className="text-sm font-semibold text-korva-ink">{conv.paciente}</p>
          <p className="text-xs text-korva-muted">WhatsApp · {conv.persona ? 'paciente simulado por IA' : 'escrito por ti'}</p>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto bg-[#efeae2] px-4 py-4">
        {conv.mensajes.map((m) => (
          <div key={m.id} className={cn('flex', m.autor === 'clinica' ? 'justify-end' : 'justify-start')}>
            <div className={cn(
              'max-w-[80%] whitespace-pre-line rounded-xl px-3 py-2 text-sm shadow-sm',
              m.autor === 'clinica' ? 'rounded-tr-none bg-[#d9fdd3]' : 'rounded-tl-none bg-white'
            )}>
              {m.texto}
              <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                {m.via === 'ia' && <><Bot size={10} /> IA ·</>}
                {m.via === 'editado' && <><Pencil size={10} /> IA editada ·</>}
                {hora(m.at)}
              </span>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      <div className="space-y-3 border-t border-korva-cream3 bg-korva-cream p-3">
        <CopilotBox conv={conv} />
        <ComposerPaciente conv={conv} />
      </div>
    </div>
  )
}
