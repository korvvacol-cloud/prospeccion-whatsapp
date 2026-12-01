/**
 * Motor de demostración · Paciente simulado con guion por persona.
 * Cada turno avanza el guion; si la clínica propuso horarios en el último
 * paso, el paciente elige uno (para que el ciclo termine en cita agendada).
 */
import type { ChatMessageInput } from '../types/schemas'
import { fold } from './signals'

const GUIONES: Record<string, string[]> = {
  'Laura Gómez': ['y eso duele mucho? la verdad me da miedo', 'ok y se puede pagar a cuotas?', 'listo, el sábado me sirve'],
  'Andrés Ruiz': ['y cuánto tiempo dura el tratamiento más o menos?', 'perfecto, mañana a las 9 me sirve'],
  'Camila Torres': ['sí por favor!! a qué hora puedo ir?', 'dale, ya salgo para allá, gracias'],
  'Jorge Patiño': ['uy está caro... en otra clínica me dieron un precio más barato', 'y si pago de contado me hacen descuento?', 'bueno, voy a la valoración, mañana a las 9'],
  'Valentina Ríos': ['ay sí! cuándo podría ir?', 'el sábado me queda perfecto'],
  'Mario Castillo': ['el sábado sí podría', 'listo, confirmo el sábado'],
  'Daniela Herrera': ['y más o menos cuánto cuesta todo el tratamiento?', 'tengo que hablarlo con mi esposo', 'listo, vamos los dos el sábado'],
  'Sergio Vega': ['y qué incluye?', 'bueno, mañana a las 9 me sirve'],
}

const GENERICO = ['y eso cuánto cuesta?', 'tienen alguna facilidad de pago?', 'listo, mañana a las 9 me sirve']

const CIERRES = ['¡Gracias! Nos vemos 👍', 'Perfecto, muchas gracias', 'Listo, allá estaré']

export function nextPatientMessage(paciente: string, mensajes: ChatMessageInput[]): string {
  const guion = GUIONES[paciente] ?? GENERICO
  const turnosPaciente = mensajes.filter((m) => m.autor === 'paciente').length
  const ultimaClinica = fold([...mensajes].reverse().find((m) => m.autor === 'clinica')?.texto ?? '')

  // Si la clínica ya confirmó la cita, el paciente se despide
  if (/confirmad|agendad|te esperamos/.test(ultimaClinica)) {
    return CIERRES[turnosPaciente % CIERRES.length]
  }
  const paso = turnosPaciente - 1
  const siguiente = guion[Math.min(paso, guion.length - 1)]

  // Si la clínica no propuso horario, el paciente no puede "aceptar" uno: pregunta por disponibilidad
  const aceptaHorario = paso >= guion.length - 1
  const propuso = /(manana|sabado|hoy)\b.*\d/.test(ultimaClinica)
  if (aceptaHorario && !propuso) return '¿y qué horarios tienen disponibles?'
  return siguiente
}
