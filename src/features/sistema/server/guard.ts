/**
 * Protección de las rutas públicas de IA: mismo origen, tamaño máximo y
 * límite de peticiones por IP. El límite es por instancia (en memoria);
 * el tope real de gasto lo pone el presupuesto del AI Gateway.
 */
import type { z } from 'zod/v4'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 40
const MAX_BODY_BYTES = 40_000
const hits = new Map<string, number[]>()

export function jsonError(status: number, message: string) {
  return Response.json({ error: { message } }, { status })
}

function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local'
}

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return false
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === request.headers.get('host')
  } catch {
    return false
  }
}

/** Valida origen, límite y cuerpo; devuelve los datos o una respuesta de error */
export async function guardRequest<S extends z.ZodType>(
  request: Request,
  schema: S
): Promise<{ ok: true; data: z.infer<S> } | { ok: false; response: Response }> {
  if (!sameOrigin(request)) return { ok: false, response: jsonError(403, 'Origen no permitido') }
  if (rateLimited(clientIp(request))) {
    return { ok: false, response: jsonError(429, 'Has hecho muchas pruebas seguidas. Espera unos minutos.') }
  }
  const raw = await request.text().catch(() => '')
  if (raw.length > MAX_BODY_BYTES) return { ok: false, response: jsonError(413, 'Conversación demasiado larga') }
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return { ok: false, response: jsonError(400, 'Cuerpo JSON inválido') }
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return { ok: false, response: jsonError(400, 'Datos inválidos') }
  return { ok: true, data: parsed.data }
}
