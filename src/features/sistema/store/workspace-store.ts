'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Analysis, BusinessReport, ClinicProfile } from '../types/schemas'

export type Autor = 'paciente' | 'clinica'

export interface Mensaje {
  id: string
  autor: Autor
  texto: string
  at: number
  /** Cómo salió el mensaje de la clínica */
  via?: 'ia' | 'editado' | 'manual'
}

export interface Conversacion {
  id: string
  paciente: string
  persona: string | null
  mensajes: Mensaje[]
  analisis: Analysis | null
  borrador: string
  estado: 'idle' | 'analizando' | 'simulando' | 'error'
  error: string | null
  actualizado: number
}

export const DEFAULT_PROFILE: ClinicProfile = {
  nombre: 'Tu clínica',
  ciudad: '',
  tratamientos:
    'Valoración: gratis. Implantes: desde $2.800.000. Alineadores invisibles: desde $6.500.000. Ortodoncia: desde $3.200.000. Diseño de sonrisa: desde $4.000.000. Blanqueamiento: $650.000. Limpieza: $150.000.',
  horarios: 'Lunes a viernes 8:00 a. m. - 7:00 p. m. Sábados 8:00 a. m. - 2:00 p. m.',
  diferenciales: 'Escáner 3D, especialistas certificados, financiación a cuotas con tarjeta de crédito.',
  tono: 'cercano',
  objetivo: 'Agendar una valoración gratuita',
}

interface WorkspaceState {
  perfil: ClinicProfile
  perfilConfigurado: boolean
  conversaciones: Conversacion[]
  seleccion: string | null
  modoAutomatico: boolean
  informe: BusinessReport | null
  informeAt: number | null
  setPerfil: (p: ClinicProfile) => void
  seleccionar: (id: string | null) => void
  crearConversacion: (paciente: string, persona: string | null) => string
  agregarMensaje: (id: string, autor: Autor, texto: string, via?: Mensaje['via']) => void
  actualizar: (id: string, patch: Partial<Conversacion>) => void
  setModoAutomatico: (v: boolean) => void
  setInforme: (i: BusinessReport | null) => void
  reiniciar: () => void
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`

export const useWorkspace = create<WorkspaceState>()(
  persist(
    (set) => ({
      perfil: DEFAULT_PROFILE,
      perfilConfigurado: false,
      conversaciones: [],
      seleccion: null,
      modoAutomatico: false,
      informe: null,
      informeAt: null,
      setPerfil: (perfil) => set({ perfil, perfilConfigurado: true }),
      seleccionar: (seleccion) => set({ seleccion }),
      crearConversacion: (paciente, persona) => {
        const id = newId()
        const conv: Conversacion = {
          id, paciente, persona, mensajes: [], analisis: null, borrador: '',
          estado: 'idle', error: null, actualizado: Date.now(),
        }
        set((s) => ({ conversaciones: [conv, ...s.conversaciones], seleccion: id }))
        return id
      },
      agregarMensaje: (id, autor, texto, via) =>
        set((s) => ({
          conversaciones: s.conversaciones.map((c) =>
            c.id === id
              ? { ...c, mensajes: [...c.mensajes, { id: newId(), autor, texto, at: Date.now(), via }], actualizado: Date.now() }
              : c
          ),
        })),
      actualizar: (id, patch) =>
        set((s) => ({ conversaciones: s.conversaciones.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      setModoAutomatico: (modoAutomatico) => set({ modoAutomatico }),
      setInforme: (informe) => set({ informe, informeAt: informe ? Date.now() : null }),
      reiniciar: () => set({ conversaciones: [], seleccion: null, informe: null, informeAt: null }),
    }),
    {
      name: 'dentaflow-demo-v1',
      // Una conversación que quedó "analizando" al cerrar la pestaña no debe quedar bloqueada
      onRehydrateStorage: () => (state) => {
        state?.conversaciones.forEach((c) => {
          if (c.estado === 'analizando' || c.estado === 'simulando') c.estado = 'idle'
        })
      },
    }
  )
)

export function useConversacionActiva(): Conversacion | null {
  return useWorkspace((s) => s.conversaciones.find((c) => c.id === s.seleccion) ?? null)
}
