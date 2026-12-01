'use client'

import { useCallback } from 'react'
import { PERSONAS } from '../data/personas'
import { sistemaApi } from '../services/sistema-api'
import { useWorkspace, type Conversacion } from '../store/workspace-store'

const toInput = (c: Conversacion) => c.mensajes.map((m) => ({ autor: m.autor, texto: m.texto }))
const get = (id: string) => useWorkspace.getState().conversaciones.find((c) => c.id === id)

/**
 * Ciclo inteligente: llega un mensaje → la IA analiza, segmenta y asesora →
 * redacta la respuesta → (copiloto) la clínica aprueba o (automático) se envía.
 */
export function useCiclo() {
  const { agregarMensaje, actualizar, crearConversacion } = useWorkspace()

  const analizar = useCallback(
    async (id: string) => {
      const conv = get(id)
      if (!conv || conv.mensajes.length === 0) return
      actualizar(id, { estado: 'analizando', error: null })
      try {
        const analisis = await sistemaApi.analizar(useWorkspace.getState().perfil, conv.paciente, toInput(conv))
        actualizar(id, { analisis, borrador: analisis.respuesta.mensaje, estado: 'idle' })
        if (useWorkspace.getState().modoAutomatico) {
          agregarMensaje(id, 'clinica', analisis.respuesta.mensaje, 'ia')
          actualizar(id, { borrador: '' })
        }
      } catch (error) {
        actualizar(id, { estado: 'error', error: error instanceof Error ? error.message : 'Error' })
      }
    },
    [actualizar, agregarMensaje]
  )

  /** Llega un mensaje de un paciente (escrito por la clínica para probar o simulado) */
  const recibir = useCallback(
    async (id: string, texto: string) => {
      const clean = texto.trim().slice(0, 1200)
      if (!clean) return
      agregarMensaje(id, 'paciente', clean)
      await analizar(id)
    },
    [agregarMensaje, analizar]
  )

  const nuevoPacienteSimulado = useCallback(async () => {
    const usados = new Set(useWorkspace.getState().conversaciones.map((c) => c.paciente))
    const persona = PERSONAS.find((p) => !usados.has(p.nombre)) ?? PERSONAS[Math.floor(Math.random() * PERSONAS.length)]
    const id = crearConversacion(persona.nombre, persona.descripcion)
    await recibir(id, persona.primerMensaje)
  }, [crearConversacion, recibir])

  const nuevoPacienteManual = useCallback(
    async (nombre: string, texto: string) => {
      const id = crearConversacion(nombre.trim() || 'Paciente nuevo', null)
      await recibir(id, texto)
    },
    [crearConversacion, recibir]
  )

  /** La clínica envía la respuesta (aprobada, editada o escrita a mano) */
  const enviar = useCallback(
    (id: string, texto: string) => {
      const conv = get(id)
      const clean = texto.trim()
      if (!conv || !clean) return
      const via = conv.analisis && clean === conv.analisis.respuesta.mensaje ? 'ia' : conv.analisis ? 'editado' : 'manual'
      agregarMensaje(id, 'clinica', clean, via)
      actualizar(id, { borrador: '' })
    },
    [agregarMensaje, actualizar]
  )

  /** El paciente simulado contesta lo que la clínica le envió */
  const simularRespuesta = useCallback(
    async (id: string) => {
      const conv = get(id)
      if (!conv) return
      actualizar(id, { estado: 'simulando', error: null })
      try {
        const persona = conv.persona ?? 'Paciente colombiano interesado en un tratamiento dental, con dudas normales de precio y tiempo.'
        const texto = await sistemaApi.simularPaciente(useWorkspace.getState().perfil, persona, toInput(conv))
        actualizar(id, { estado: 'idle' })
        await recibir(id, texto)
      } catch (error) {
        actualizar(id, { estado: 'error', error: error instanceof Error ? error.message : 'Error' })
      }
    },
    [actualizar, recibir]
  )

  return { analizar, recibir, nuevoPacienteSimulado, nuevoPacienteManual, enviar, simularRespuesta }
}
