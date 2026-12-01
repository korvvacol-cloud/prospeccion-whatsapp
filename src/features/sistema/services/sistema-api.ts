'use client'

/**
 * Demo sin costo: todo el "cerebro" corre en el navegador con el motor de
 * demostración. La pausa simula el tiempo de análisis para que se vea el proceso.
 */
import { analyzeLocally } from '../engine/analyze'
import { nextPatientMessage } from '../engine/patient'
import { buildReport } from '../engine/report'
import type { Conversacion } from '../store/workspace-store'
import type { Analysis, BusinessReport, ChatMessageInput, ClinicProfile } from '../types/schemas'
import { computeBusinessMetrics } from '../utils/metrics'

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const sistemaApi = {
  async analizar(perfil: ClinicProfile, paciente: string, mensajes: ChatMessageInput[]): Promise<Analysis> {
    await pausa(2600)
    return analyzeLocally(perfil, paciente, mensajes)
  },

  async simularPaciente(paciente: string, mensajes: ChatMessageInput[]): Promise<string> {
    await pausa(1400)
    return nextPatientMessage(paciente, mensajes)
  },

  async informe(perfil: ClinicProfile, conversaciones: Conversacion[]): Promise<BusinessReport> {
    await pausa(2200)
    return buildReport(perfil, computeBusinessMetrics(conversaciones))
  },
}
