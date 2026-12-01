/**
 * Motor de demostración · Informe estratégico a partir de las métricas reales
 * de las conversaciones de la demo (sin IA de pago).
 */
import type { BusinessReport, ClinicProfile } from '../types/schemas'
import type { BusinessMetrics } from '../utils/metrics'

const money = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', notation: 'compact', maximumFractionDigits: 1 }).format(n)

export function buildReport(perfil: ClinicProfile, m: BusinessMetrics): BusinessReport {
  const top = m.porTratamiento[0]
  const objecion = m.objeciones[0]
  const conversion = m.analizadas ? Math.round((m.agendados / m.analizadas) * 100) : 0

  const oportunidades: BusinessReport['oportunidades'] = []
  if (top) {
    oportunidades.push({
      titulo: `Impulsar ${top.label.toLowerCase()}`,
      detalle: `Es el tratamiento con más dinero en juego (${money(top.valor)} en ${top.value} conversaciones). Destácalo en anuncios y en el primer mensaje.`,
      impacto: 'alto',
    })
  }
  if (m.calientes > 0) {
    oportunidades.push({
      titulo: `Cerrar a los ${m.calientes} pacientes calientes`,
      detalle: 'Tienen alta probabilidad de compra: llámalos hoy y ofréceles horario esta semana.',
      impacto: 'alto',
    })
  }
  if (objecion) {
    oportunidades.push({
      titulo: `Preparar respuesta a "${objecion.label.toLowerCase()}"`,
      detalle: `Es la objeción más repetida (${objecion.value} veces). Una respuesta estándar con opciones de pago o diferenciales sube el cierre.`,
      impacto: 'medio',
    })
  }

  return {
    mensaje_clave:
      m.calientes > 0
        ? `Tienes ${m.calientes} paciente(s) listos para decidir: la velocidad de respuesta define quién se los queda.`
        : 'Cada conversación es una oportunidad: responder rápido y proponer horarios concretos es lo que más convierte.',
    diagnostico: `${perfil.nombre} recibió ${m.conversaciones} conversaciones; ${m.agendados} terminaron en cita (${conversion}%). Hay ${money(m.valorPotencial)} en juego y un pronóstico de ${money(m.valorPronosticado)} según la probabilidad de cada paciente. La probabilidad promedio de compra es ${m.puntajePromedio}%.`,
    oportunidades,
    riesgos: [
      m.urgencias > 0 ? `${m.urgencias} urgencia(s): si no se atienden hoy, se van a otra clínica.` : null,
      m.frios > 0 ? `${m.frios} paciente(s) fríos: sin seguimiento se pierden en 48 horas.` : null,
      'Responder tarde en la noche: muchos pacientes escriben fuera de horario.',
    ].filter((r): r is string => Boolean(r)),
    acciones_semana: [
      'Atender primero las acciones marcadas "Ahora" en Qué hacer hoy',
      'Hacer el seguimiento de 2 horas a quien no respondió',
      'Confirmar todas las citas un día antes',
      top ? `Crear una oferta o contenido para ${top.label.toLowerCase()}` : 'Definir el tratamiento estrella de la clínica',
    ],
  }
}
