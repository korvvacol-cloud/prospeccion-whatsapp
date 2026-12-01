'use client'

import { useState } from 'react'
import { Loader2, Sparkles, UserPlus } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useCiclo } from '../hooks/useCiclo'
import { useWorkspace } from '../store/workspace-store'
import { Badge, KButton, PRIORIDAD, TEMPERATURA } from './ui'

function NuevoPacienteManual({ onDone }: { onDone: () => void }) {
  const { nuevoPacienteManual } = useCiclo()
  const [nombre, setNombre] = useState('')
  const [texto, setTexto] = useState('')
  return (
    <form
      className="space-y-2 rounded-xl border border-korva-cream3 bg-korva-cream p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!texto.trim()) return
        nuevoPacienteManual(nombre, texto)
        onDone()
      }}
    >
      <p className="text-xs font-semibold text-korva-muted">Escribe como si fueras un paciente</p>
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Nombre del paciente"
        className="w-full rounded-lg border border-korva-cream3 bg-white px-3 py-2 text-sm outline-none focus:border-korva-olive5" />
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1200} rows={3} autoFocus
        placeholder="Ej: Hola, ¿cuánto cuesta el diseño de sonrisa?"
        className="w-full resize-none rounded-lg border border-korva-cream3 bg-white px-3 py-2 text-sm outline-none focus:border-korva-olive5" />
      <div className="flex gap-2">
        <KButton type="submit" className="flex-1" disabled={!texto.trim()}>Enviar a la clínica</KButton>
        <KButton variant="ghost" onClick={onDone}>Cancelar</KButton>
      </div>
    </form>
  )
}

export function ConversationList() {
  const { conversaciones, seleccion, seleccionar } = useWorkspace()
  const { nuevoPacienteSimulado } = useCiclo()
  const [manual, setManual] = useState(false)
  const ordenadas = [...conversaciones].sort(
    (a, b) => (b.analisis?.puntaje ?? -1) - (a.analisis?.puntaje ?? -1) || b.actualizado - a.actualizado
  )

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 border-b border-korva-cream3 p-3">
        <KButton variant="lime" className="w-full" onClick={() => nuevoPacienteSimulado()}>
          <Sparkles size={16} /> Llega un paciente nuevo
        </KButton>
        {manual ? (
          <NuevoPacienteManual onDone={() => setManual(false)} />
        ) : (
          <KButton variant="ghost" className="w-full" onClick={() => setManual(true)}>
            <UserPlus size={16} /> Escribir como paciente
          </KButton>
        )}
      </div>
      <ul className="flex-1 overflow-y-auto" aria-label="Conversaciones">
        {ordenadas.length === 0 && (
          <li className="p-6 text-center text-sm text-korva-muted">
            Aún no hay mensajes. Pulsa <b>Llega un paciente nuevo</b> y mira cómo trabaja la IA.
          </li>
        )}
        {ordenadas.map((c) => {
          const a = c.analisis
          const ultimo = c.mensajes[c.mensajes.length - 1]
          const t = a ? TEMPERATURA[a.temperatura] : null
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => seleccionar(c.id)}
                className={cn(
                  'w-full border-b border-korva-cream3/70 px-3 py-3 text-left transition hover:bg-korva-cream2',
                  seleccion === c.id && 'bg-korva-cream2'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', t?.dot ?? 'bg-korva-cream3')} />
                  <span className="flex-1 truncate text-sm font-semibold text-korva-ink">{c.paciente}</span>
                  {c.estado === 'analizando' || c.estado === 'simulando' ? (
                    <Loader2 size={14} className="animate-spin text-korva-olive5" />
                  ) : a ? (
                    <span className="font-display text-sm font-extrabold text-korva-olive">{a.puntaje}</span>
                  ) : null}
                </div>
                {ultimo && (
                  <p className="mt-1 truncate pl-4 text-xs text-korva-muted">
                    {ultimo.autor === 'clinica' ? 'Tú: ' : ''}{ultimo.texto}
                  </p>
                )}
                {a && (
                  <div className="mt-2 flex flex-wrap gap-1 pl-4">
                    <Badge className={t!.cls}>{t!.label}</Badge>
                    <Badge className="bg-korva-cream3 text-korva-olive">{a.tratamiento}</Badge>
                    {a.accion_equipo.prioridad === 'ahora' && <Badge className={PRIORIDAD.ahora.cls}>Actuar ahora</Badge>}
                  </div>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
