import { simulatePatientTurn } from '@/features/sistema/server/ai'
import { guardRequest, jsonError } from '@/features/sistema/server/guard'
import { patientRequestSchema } from '@/features/sistema/types/schemas'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Simula la siguiente respuesta de un paciente (para probar el ciclo completo) */
export async function POST(request: Request) {
  const g = await guardRequest(request, patientRequestSchema)
  if (!g.ok) return g.response
  const { perfil, persona, mensajes } = g.data
  const result = await simulatePatientTurn(perfil, persona, mensajes)
  return result.ok ? Response.json({ mensaje: result.data }) : jsonError(result.status, result.message)
}
