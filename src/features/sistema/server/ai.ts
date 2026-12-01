/**
 * Motor de IA del sistema KORVA. SOLO SERVIDOR.
 * Claude Opus 5.5 vía Vercel AI Gateway con el SDK oficial de Anthropic.
 * Autenticación: token OIDC del despliegue en Vercel (o AI_GATEWAY_API_KEY en local).
 */
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { getVercelOidcToken } from '@vercel/oidc'
import type { z } from 'zod/v4'
import {
  analysisSchema,
  patientTurnSchema,
  reportSchema,
  type Analysis,
  type BusinessReport,
  type ChatMessageInput,
  type ClinicProfile,
} from '../types/schemas'
import { ANALYZE_SYSTEM, PATIENT_SYSTEM, REPORT_SYSTEM } from './prompts'

const MODEL = 'anthropic/claude-opus-5.5'
const GATEWAY_URL = 'https://ai-gateway.vercel.sh'

export type AiResult<T> = { ok: true; data: T } | { ok: false; status: number; message: string }

async function client(): Promise<Anthropic> {
  const apiKey = process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken())
  return new Anthropic({ apiKey, baseURL: GATEWAY_URL, timeout: 60_000, maxRetries: 1 })
}

function profileBlock(p: ClinicProfile): string {
  return [
    `<perfil_clinica>`,
    `Nombre: ${p.nombre}`,
    `Ciudad: ${p.ciudad || 'No indicada'}`,
    `Tratamientos y precios: ${p.tratamientos || 'No indicados'}`,
    `Horarios: ${p.horarios || 'No indicados'}`,
    `Diferenciales: ${p.diferenciales || 'No indicados'}`,
    `Tono: ${p.tono}`,
    `Objetivo de cada conversación: ${p.objetivo || 'Agendar una valoración'}`,
    `</perfil_clinica>`,
  ].join('\n')
}

function conversationBlock(mensajes: ChatMessageInput[], paciente?: string): string {
  const lines = mensajes.map((m) => `[${m.autor === 'paciente' ? 'PACIENTE' : 'CLÍNICA'}] ${m.texto}`)
  return `<conversacion paciente="${(paciente || 'Paciente').replace(/"/g, '')}">\n${lines.join('\n')}\n</conversacion>`
}

/** Llama a Claude con salida estructurada y traduce errores a mensajes en español */
async function structured<S extends z.ZodType>(
  system: string,
  user: string,
  schema: S,
  effort: 'low' | 'medium'
): Promise<AiResult<z.infer<S>>> {
  try {
    const response = await (await client()).messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system,
      output_config: { effort, format: zodOutputFormat(schema) },
      messages: [{ role: 'user', content: user }],
    })
    if (response.stop_reason === 'refusal') {
      return { ok: false, status: 422, message: 'La IA no pudo procesar este mensaje. Prueba con otro texto.' }
    }
    if (!response.parsed_output) {
      return { ok: false, status: 502, message: 'La IA devolvió una respuesta incompleta. Intenta de nuevo.' }
    }
    return { ok: true, data: response.parsed_output as z.infer<S> }
  } catch (error) {
    return { ok: false, ...describeError(error) }
  }
}

function describeError(error: unknown): { status: number; message: string } {
  // Registro para diagnóstico: estado y mensaje del gateway (nunca credenciales)
  if (error instanceof Anthropic.APIError) console.error(`[sistema/ia] ${error.status} ${error.message}`)
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 429, message: 'Hay mucha demanda en este momento. Espera unos segundos y reintenta.' }
  }
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return { status: 503, message: 'El servicio de IA no está autorizado todavía.' }
  }
  if (error instanceof Anthropic.APIConnectionTimeoutError) {
    return { status: 504, message: 'La IA tardó demasiado en responder. Intenta de nuevo.' }
  }
  if (error instanceof Anthropic.APIError) {
    // 402: se alcanzó el límite de gasto configurado en el AI Gateway
    if (error.status === 402) return { status: 503, message: 'Se alcanzó el límite de uso de la demo por hoy.' }
    return { status: 502, message: 'El servicio de IA no respondió correctamente. Intenta de nuevo.' }
  }
  if (error instanceof Error && error.name === 'VercelOidcTokenError') {
    return { status: 503, message: 'La IA no está configurada en este entorno (solo funciona publicada en Vercel).' }
  }
  console.error('Error inesperado de IA', error)
  return { status: 500, message: 'Error inesperado. Intenta de nuevo.' }
}

/** Limita números y listas que la IA pudiera devolver fuera de rango */
function sanitize(a: Analysis): Analysis {
  return {
    ...a,
    puntaje: Math.round(Math.min(100, Math.max(0, a.puntaje))),
    valor_estimado_cop: Math.max(0, Math.round(a.valor_estimado_cop)),
    razones_puntaje: a.razones_puntaje.slice(0, 4),
    consejos_cierre: a.consejos_cierre.slice(0, 3),
    seguimiento: a.seguimiento.slice(0, 4),
    objeciones: a.objeciones.slice(0, 5),
    etiquetas: a.etiquetas.slice(0, 6),
  }
}

export async function analyzeConversation(
  perfil: ClinicProfile,
  paciente: string,
  mensajes: ChatMessageInput[]
): Promise<AiResult<Analysis>> {
  const user = `${profileBlock(perfil)}\n\n${conversationBlock(mensajes, paciente)}\n\nAnaliza la conversación, asesora al equipo y redacta la respuesta para el paciente.`
  const result = await structured(ANALYZE_SYSTEM, user, analysisSchema, 'low')
  return result.ok ? { ok: true, data: sanitize(result.data) } : result
}

export async function simulatePatientTurn(
  perfil: ClinicProfile,
  persona: string,
  mensajes: ChatMessageInput[]
): Promise<AiResult<string>> {
  const user = `Clínica: ${perfil.nombre} (${perfil.ciudad || 'Colombia'}).\n<persona>${persona}</persona>\n\n${conversationBlock(mensajes)}\n\nEscribe el siguiente mensaje del paciente.`
  const result = await structured(PATIENT_SYSTEM, user, patientTurnSchema, 'low')
  return result.ok ? { ok: true, data: result.data.mensaje.slice(0, 600) } : result
}

export async function generateBusinessReport(
  perfil: ClinicProfile,
  metricas: Record<string, number | string>,
  casos: unknown[]
): Promise<AiResult<BusinessReport>> {
  const user = `${profileBlock(perfil)}\n\n<metricas>${JSON.stringify(metricas)}</metricas>\n\n<casos>${JSON.stringify(casos)}</casos>\n\nEscribe el informe para el dueño de la clínica.`
  return structured(REPORT_SYSTEM, user, reportSchema, 'medium')
}
