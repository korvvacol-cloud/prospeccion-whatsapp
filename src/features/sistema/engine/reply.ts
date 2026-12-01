/**
 * Motor de demostración · Paso 3: redactar la respuesta al paciente con los
 * datos de la clínica (precios, horarios, diferenciales) y cerrar con 2 horarios.
 */
import type { Analysis, ClinicProfile } from '../types/schemas'
import type { Situacion } from './analyze'
import { fold, priceText, type Signals } from './signals'

function saludo(perfil: ClinicProfile, nombre: string, primerMensaje: boolean): string {
  if (!primerMensaje) return ''
  if (perfil.tono === 'premium') return `Hola ${nombre}, es un gusto atenderte en ${perfil.nombre}. `
  if (perfil.tono === 'profesional') return `Hola ${nombre}, gracias por escribir a ${perfil.nombre}. `
  return `¡Hola ${nombre}! 😊 `
}

function horarios(perfil: ClinicProfile): [string, string] {
  const sabado = fold(perfil.horarios).includes('sabado')
  return ['mañana a las 9:00 a. m.', sabado ? 'el sábado a las 10:00 a. m.' : 'mañana a las 4:00 p. m.']
}

function precioLinea(perfil: ClinicProfile, s: Signals): string {
  const t = s.tratamiento
  if (!t || t.id === 'urgencia') return ''
  if (s.clinicaDioPrecio && !s.pidePrecio) return ''
  const precio = priceText(perfil, t)
  return precio
    ? `${t.nombre}: ${precio}. `
    : `El valor de ${t.nombre.toLowerCase()} depende de tu caso; en la valoración te lo damos exacto. `
}

function financiacion(perfil: ClinicProfile): string {
  return /cuota|financ|credito/.test(fold(perfil.diferenciales))
    ? 'Además manejamos pago a cuotas para que sea más fácil. '
    : 'Te damos opciones de pago que se ajusten a ti. '
}

function diferencial(perfil: ClinicProfile): string {
  const d = perfil.diferenciales.split(/[,.]/)[0]?.trim()
  return d ? `Aquí contamos con ${d.charAt(0).toLowerCase()}${d.slice(1)}. ` : ''
}

function extras(perfil: ClinicProfile, s: Signals): string {
  let out = ''
  if (s.miedoAhora && !s.urgencia) {
    out += 'Es totalmente normal sentir eso 💚 Trabajamos con anestesia y con mucho cuidado; la mayoría de pacientes nos dicen que fue mucho más fácil de lo que esperaban. '
  }
  if (s.pideHorario && !s.aceptaHorario && perfil.horarios) out += `Nuestro horario: ${perfil.horarios.replace(/\.\s*$/, '')}. `
  if (s.pideUbicacion && !s.aceptaHorario) out += `Estamos en ${perfil.ciudad || 'la ciudad'}; ya te comparto la ubicación exacta 📍 `
  return out
}

function cierre(perfil: ClinicProfile): string {
  const [a, b] = horarios(perfil)
  const objetivo = perfil.objetivo?.trim() || 'una valoración'
  return `¿Te agendo ${objetivo.toLowerCase().replace(/^agendar\s+/, '')} ${a} o ${b}?`
}

const PLANTILLA: Record<Situacion, (perfil: ClinicProfile, s: Signals) => [string, string, string]> = {
  agendado: () => ['¡Listo! Tu cita queda confirmada ✅ Te envío la ubicación y te recordaremos un día antes. ¡Te esperamos!', 'Confirmar la cita y reducir inasistencias', 'Confirmación + recordatorio anticipado'],
  urgencia: (p) => [`Lamento mucho que tengas dolor 😟 Ya le avisé al equipo para darte prioridad. Tenemos un espacio de urgencia hoy en ${p.nombre}. ¿Te lo reservo?`, 'Atender la urgencia hoy', 'Empatía + prioridad + cierre inmediato'],
  inasistencia: (p) => [`No te preocupes, lo reprogramamos para que no pierdas tu lugar. ${cierre(p).replace('¿Te agendo', '¿Te queda mejor')}`, 'Reprogramar sin perder al paciente', 'Facilitar en vez de insistir'],
  fecha: (p, s) => [`¡Claro que sí! Si empezamos pronto, llegas a tiempo para tu fecha. ${precioLinea(p, s)}${cierre(p)}`, 'Usar su fecha límite para agendar ya', 'Urgencia positiva + propuesta concreta'],
  precio: (p, s) => [`Entiendo totalmente. ${precioLinea(p, s)}${financiacion(p)}En la valoración sin costo te damos el valor exacto según tu caso. ${cierre(p)}`, 'Resolver la objeción de precio', 'Valor y facilidades antes que descuento'],
  comparando: (p, s) => [`¡Qué bueno que compares! ${diferencial(p)}${precioLinea(p, s)}Te invito a la valoración sin costo para que decidas con toda la información. ${cierre(p)}`, 'Diferenciarse de la competencia', 'Diferenciación + prueba sin riesgo'],
  ninos: (p, s) => [`Sí, atendemos niños con mucho cuidado y paciencia 💚 ${precioLinea(p, s)}Lo ideal es que vengan en familia a la valoración para explicarles todo. ${cierre(p)}`, 'Dar confianza a la familia', 'Confianza + invitación a ambos padres'],
  upsell: (p, s) => [`${precioLinea(p, s)}En la misma cita te hacemos una revisión completa para que tu sonrisa quede perfecta. ${cierre(p)}`, 'Agendar y abrir la puerta a otros tratamientos', 'Entrada fácil + valoración completa'],
  general: (p, s) => [`${precioLinea(p, s)}${s.tratamiento ? diferencial(p) : 'Con gusto te ayudo. '}${cierre(p)}`, 'Llevar la conversación a la valoración', 'Respuesta directa + dos opciones de horario'],
}

export function buildReply(perfil: ClinicProfile, nombre: string, s: Signals, sit: Situacion): Analysis['respuesta'] {
  const [cuerpo, objetivo, tecnica] = PLANTILLA[sit](perfil, s)
  const gracias = s.agradece && sit !== 'agendado' ? '¡Con todo gusto! ' : ''
  const mensaje = `${saludo(perfil, nombre, s.respuestasPaciente === 1)}${gracias}${extras(perfil, s)}${cuerpo}`
  return { mensaje: mensaje.replace(/\s{2,}/g, ' ').trim(), objetivo, tecnica }
}
