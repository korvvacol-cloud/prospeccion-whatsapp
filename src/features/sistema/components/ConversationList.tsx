'use client'

import { useState } from 'react'
import { Loader2, Sparkles, UserPlus } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useCiclo } from '../hooks/useCiclo'
import { useWorkspace } from '../store/workspace-store'
import { Avatar, Badge, KButton, PRIORIDAD, TEMPERATURA } from './ui'

function NuevoPacienteManual({ onDone }: { onDone: () => void }) {
  const { nuevoPacienteManual } = useCiclo()
  const [nombre, setNombre] = useState('')
  const [texto, setTexto] = useState('')
  return (
    <form
      className="space-y-2 rounded-xl border border-dent-line bg-dent-bg p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!texto.trim()) return
        nuevoPacienteManual(nombre, texto)
        onDone()
      }}
    >
      <p className="text-xs font-semibold text-dent-muted">Escribe como si fueras un paciente</p>
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} placeholder="Nombre del paciente"
        className="w-full rounded-lg border border-dent-line bg-white px-3 py-2 text-sm outline-none focus:border-dent-blue" />
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={1200} rows={3} autoFocus
        placeholder="Ej: Hola, ¿cuánto cuesta el diseño de sonrisa?"
        className="w-full resize-none rounded-lg border border-dent-line bg-white px-3 py-2 text-sm outline-none focus:border-dent-blue" />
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
      <div className="space-y-2 border-b border-dent-line/70 p-3">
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
      <p className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-[.15em] text-dent-muted">
        Pacientes {ordenadas.length > 0 && <span className="text-dent-blue">· {ordenadas.length}</span>}
      </p>
      <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-3" aria-label="Conversaciones">
        {ordenadas.length === 0 && (
          <li className="m-2 rounded-2xl border border-dashed border-dent-line p-6 text-center text-sm text-dent-muted">
            Aún no hay mensajes. Pulsa <b className="text-dent-navy">Llega un paciente nuevo</b> y mira el sistema trabajar.
          </li>
        )}
        {ordenadas.map((c) => {
          const a = c.analisis
          const ultimo = c.mensajes[c.mensajes.length - 1]
          const t = a ? TEMPERATURA[a.temperatura] : null
          const activa = seleccion === c.id
          return (
            <li key={c.id} className="animate-fade-up">
              <button
                type="button"
                onClick={() => seleccionar(c.id)}
                className={cn(
                  'relative w-full rounded-2xl px-3 py-3 text-left transition-all',
                  activa ? 'bg-white shadow-[0_6px_20px_-10px_rgba(31,111,214,.45)] ring-1 ring-dent-accent/40' : 'hover:bg-white/80'
                )}
              >
                {activa && <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b from-dent-accent to-dent-blue" />}
                <div className="flex items-center gap-3">
                  <Avatar name={c.paciente} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="flex-1 truncate text-sm font-bold text-dent-ink">{c.paciente}</span>
                      {c.estado === 'analizando' || c.estado === 'simulando' ? (
                        <Loader2 size={15} className="animate-spin text-dent-blue" />
                      ) : a ? (
                        <span className={cn('rounded-full bg-gradient-to-r px-2 py-0.5 font-display text-xs font-extrabold text-white', t!.ring)}>{a.puntaje}</span>
                      ) : null}
                    </div>
                    {ultimo && (
                      <p className="mt-0.5 truncate text-xs text-dent-muted">
                        {ultimo.autor === 'clinica' ? 'Tú: ' : ''}{ultimo.texto}
                      </p>
                    )}
                  </div>
                </div>
                {a && (
                  <div className="mt-2 flex flex-wrap gap-1 pl-[50px]">
                    <Badge className={t!.cls}>{t!.label}</Badge>
                    <Badge className="bg-dent-bg2 text-dent-navy7">{a.tratamiento}</Badge>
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
