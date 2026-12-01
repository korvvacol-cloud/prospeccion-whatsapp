import { generateBusinessReport } from '@/features/sistema/server/ai'
import { guardRequest, jsonError } from '@/features/sistema/server/guard'
import { reportRequestSchema } from '@/features/sistema/types/schemas'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Informe estratégico del negocio a partir de las conversaciones analizadas */
export async function POST(request: Request) {
  const g = await guardRequest(request, reportRequestSchema)
  if (!g.ok) return g.response
  const { perfil, metricas, casos } = g.data
  const result = await generateBusinessReport(perfil, metricas, casos)
  return result.ok ? Response.json({ informe: result.data }) : jsonError(result.status, result.message)
}
