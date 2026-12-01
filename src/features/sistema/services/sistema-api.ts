'use client'

import type { Analysis, BusinessReport, ChatMessageInput, ClinicProfile } from '../types/schemas'

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = (await response.json().catch(() => null)) as (T & { error?: { message?: string } }) | null
  if (!response.ok) throw new Error(data?.error?.message ?? `Error ${response.status}`)
  return data as T
}

/** Solo los últimos 30 mensajes viajan a la IA */
const recent = (m: ChatMessageInput[]) => m.slice(-30)

export const sistemaApi = {
  analizar: (perfil: ClinicProfile, paciente: string, mensajes: ChatMessageInput[]) =>
    post<{ analisis: Analysis }>('/api/sistema/analizar', { perfil, paciente, mensajes: recent(mensajes) }).then(
      (r) => r.analisis
    ),

  simularPaciente: (perfil: ClinicProfile, persona: string, mensajes: ChatMessageInput[]) =>
    post<{ mensaje: string }>('/api/sistema/paciente', { perfil, persona, mensajes: recent(mensajes) }).then(
      (r) => r.mensaje
    ),

  informe: (perfil: ClinicProfile, metricas: Record<string, number | string>, casos: unknown[]) =>
    post<{ informe: BusinessReport }>('/api/sistema/informe', { perfil, metricas, casos }).then((r) => r.informe),
}
