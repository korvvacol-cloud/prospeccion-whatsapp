export interface TemplateContext {
  nombre_negocio: string
  nombre_contacto?: string | null
  ciudad?: string | null
  sector?: string | null
}

/** Demo pública de KORVA que se personaliza con ?c=negocio&ciudad=… */
export const DEMO_BASE_URL = process.env.NEXT_PUBLIC_DEMO_URL ?? 'https://korva-sistema-clinicas.vercel.app'

/** Enlace a la demo con el nombre y la ciudad del prospecto */
export function demoUrl(ctx: Pick<TemplateContext, 'nombre_negocio' | 'ciudad'>): string {
  const params = new URLSearchParams({ c: ctx.nombre_negocio.trim() })
  if (ctx.ciudad?.trim()) params.set('ciudad', ctx.ciudad.trim())
  return `${DEMO_BASE_URL.replace(/\/+$/, '')}/?${params.toString()}`
}

/**
 * Reemplaza {contacto}, {negocio}, {ciudad}, {sector} y {demo} con los datos del contacto.
 * Si falta el nombre del contacto usa un saludo neutro.
 */
export function renderTemplate(contenido: string, ctx: TemplateContext): string {
  const values: Record<string, string> = {
    contacto: ctx.nombre_contacto?.trim() || '',
    negocio: ctx.nombre_negocio,
    ciudad: ctx.ciudad?.trim() || 'tu ciudad',
    sector: ctx.sector?.trim() || 'tu sector',
    demo: demoUrl(ctx),
  }
  return contenido
    .replace(/\{(contacto|negocio|ciudad|sector|demo)\}/gi, (_, key: string) => values[key.toLowerCase()])
    .replace(/ +,/g, ',')
    .replace(/ {2,}/g, ' ')
}
