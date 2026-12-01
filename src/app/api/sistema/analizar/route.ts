import { analyzeConversation } from '@/features/sistema/server/ai'
import { guardRequest, jsonError } from '@/features/sistema/server/guard'
import { analyzeRequestSchema } from '@/features/sistema/types/schemas'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Analiza la conversación, segmenta, asesora al equipo y redacta la respuesta */
export async function POST(request: Request) {
  const g = await guardRequest(request, analyzeRequestSchema)
  if (!g.ok) return g.response
  const { perfil, paciente, mensajes } = g.data
  const result = await analyzeConversation(perfil, paciente, mensajes)
  return result.ok ? Response.json({ analisis: result.data }) : jsonError(result.status, result.message)
}
