import type { Conversacion } from '../store/workspace-store'
import type { Analysis } from '../types/schemas'

export interface Count {
  label: string
  value: number
}

export interface BusinessMetrics {
  conversaciones: number
  analizadas: number
  calientes: number
  tibios: number
  frios: number
  urgencias: number
  agendados: number
  valorPotencial: number
  valorPronosticado: number
  puntajePromedio: number
  respuestasIA: number
  respuestasEditadas: number
  porEtapa: Count[]
  porTratamiento: (Count & { valor: number })[]
  objeciones: Count[]
  acciones: { conversacion: string; paciente: string; puntaje: number; accion: Analysis['accion_equipo'] }[]
}

const ETAPAS: Analysis['etapa'][] = ['descubrimiento', 'consideracion', 'decision', 'agendado', 'perdido']
const PRIORIDAD = { ahora: 0, hoy: 1, esta_semana: 2 } as const

function countBy(items: string[]): Count[] {
  const map = new Map<string, number>()
  items.forEach((raw) => {
    const key = raw.trim()
    if (key) map.set(key, (map.get(key) ?? 0) + 1)
  })
  return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

function capitalize(s: string): string {
  const t = s.trim().toLowerCase()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Métricas del negocio a partir de las conversaciones reales analizadas por la IA */
export function computeBusinessMetrics(conversaciones: Conversacion[]): BusinessMetrics {
  const analizadas = conversaciones.filter((c): c is Conversacion & { analisis: Analysis } => c.analisis !== null)
  const a = analizadas.map((c) => c.analisis)
  const mensajesClinica = conversaciones.flatMap((c) => c.mensajes.filter((m) => m.autor === 'clinica'))

  const tratamientos = new Map<string, { value: number; valor: number }>()
  a.forEach((x) => {
    const key = capitalize(x.tratamiento || 'Sin definir')
    const prev = tratamientos.get(key) ?? { value: 0, valor: 0 }
    tratamientos.set(key, { value: prev.value + 1, valor: prev.valor + x.valor_estimado_cop })
  })

  return {
    conversaciones: conversaciones.length,
    analizadas: a.length,
    calientes: a.filter((x) => x.temperatura === 'caliente').length,
    tibios: a.filter((x) => x.temperatura === 'tibio').length,
    frios: a.filter((x) => x.temperatura === 'frio').length,
    urgencias: a.filter((x) => x.urgencia === 'alta').length,
    agendados: a.filter((x) => x.etapa === 'agendado').length,
    valorPotencial: a.filter((x) => x.etapa !== 'perdido').reduce((s, x) => s + x.valor_estimado_cop, 0),
    valorPronosticado: Math.round(a.reduce((s, x) => s + (x.valor_estimado_cop * x.puntaje) / 100, 0)),
    puntajePromedio: a.length ? Math.round(a.reduce((s, x) => s + x.puntaje, 0) / a.length) : 0,
    respuestasIA: mensajesClinica.filter((m) => m.via === 'ia').length,
    respuestasEditadas: mensajesClinica.filter((m) => m.via === 'editado').length,
    porEtapa: ETAPAS.map((e) => ({ label: e, value: a.filter((x) => x.etapa === e).length })),
    porTratamiento: [...tratamientos.entries()]
      .map(([label, v]) => ({ label, ...v }))
      .sort((x, y) => y.valor - x.valor),
    objeciones: countBy(a.flatMap((x) => x.objeciones.map(capitalize))).slice(0, 6),
    acciones: analizadas
      .filter((c) => c.analisis.etapa !== 'perdido')
      .map((c) => ({ conversacion: c.id, paciente: c.paciente, puntaje: c.analisis.puntaje, accion: c.analisis.accion_equipo }))
      .sort((x, y) => PRIORIDAD[x.accion.prioridad] - PRIORIDAD[y.accion.prioridad] || y.puntaje - x.puntaje),
  }
}
