/**
 * Motor de demostración (sin costo, corre en el navegador).
 * Paso 1: detectar señales comerciales en el texto del paciente.
 */
import type { ChatMessageInput, ClinicProfile } from '../types/schemas'

export const fold = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Palabras cortas ("si", "ok", "hoy") deben coincidir completas; las largas, por prefijo */
const has = (text: string, words: string[]) =>
  words.some((w) => new RegExp(`(^|[^a-z])${w}${w.length <= 3 ? '([^a-z]|$)' : ''}`).test(text))

export interface Treatment {
  id: string
  nombre: string
  claves: string[]
  defaultValor: number
}

export const TREATMENTS: Treatment[] = [
  { id: 'implantes', nombre: 'Implantes', claves: ['implant', 'me falta una muela', 'me falta un diente', 'muela perdida', 'diente perdido'], defaultValor: 2_800_000 },
  { id: 'alineadores', nombre: 'Alineadores invisibles', claves: ['alineador', 'invisalign', 'invisible', 'transparente'], defaultValor: 6_500_000 },
  { id: 'ortodoncia', nombre: 'Ortodoncia', claves: ['ortodoncia', 'bracket', 'frenillo', 'dientes torcidos'], defaultValor: 3_200_000 },
  { id: 'diseno', nombre: 'Diseño de sonrisa', claves: ['diseno de sonrisa', 'carilla', 'resinas esteticas'], defaultValor: 4_000_000 },
  { id: 'blanqueamiento', nombre: 'Blanqueamiento', claves: ['blanqueamiento', 'blanquear', 'dientes amarillos'], defaultValor: 650_000 },
  { id: 'limpieza', nombre: 'Limpieza', claves: ['limpieza', 'profilaxis'], defaultValor: 150_000 },
  { id: 'urgencia', nombre: 'Urgencia dental', claves: ['me duele', 'duele', 'dolor', 'hinchad', 'sangra', 'se me partio', 'infeccion'], defaultValor: 350_000 },
]

export interface Signals {
  tratamiento: Treatment | null
  pregunta: string
  pidePrecio: boolean
  financiacion: boolean
  caro: boolean
  urgencia: boolean
  fechaLimite: boolean
  miedo: boolean
  comparando: boolean
  quiereAgendar: boolean
  aceptaHorario: boolean
  riesgoInasistencia: boolean
  ninos: boolean
  pideUbicacion: boolean
  pideHorario: boolean
  agradece: boolean
  respuestasPaciente: number
  clinicaPropusoHorario: boolean
  /** Miedo expresado en el último mensaje (para tranquilizar ahora) */
  miedoAhora: boolean
  /** La clínica ya dio un precio antes: no repetirlo si no lo vuelven a pedir */
  clinicaDioPrecio: boolean
}

/** Valor del tratamiento según los precios del perfil (ej: "Implantes: desde $2.800.000") */
export function priceFromProfile(perfil: ClinicProfile, t: Treatment): number | null {
  const text = fold(perfil.tratamientos)
  const key = fold(t.nombre).split(' ')[0]
  const idx = text.indexOf(key)
  if (idx === -1) return null
  const match = text.slice(idx, idx + 80).match(/\$\s?([\d.,]+)/)
  if (!match) return null
  const n = Number(match[1].replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

/** Texto del precio tal como lo escribió la clínica, para citarlo en la respuesta */
export function priceText(perfil: ClinicProfile, t: Treatment): string | null {
  const text = perfil.tratamientos
  const idx = fold(text).indexOf(fold(t.nombre).split(' ')[0])
  if (idx === -1) return null
  const segment = text.slice(idx).split(/[.\n;](?!\d)/)[0]
  const parts = segment.split(':')
  return parts.length > 1 ? parts.slice(1).join(':').trim() : null
}

export function detectSignals(mensajes: ChatMessageInput[]): Signals {
  const paciente = mensajes.filter((m) => m.autor === 'paciente')
  const all = fold(paciente.map((m) => m.texto).join(' \n '))
  const last = fold(paciente[paciente.length - 1]?.texto ?? '')
  const lastClinic = fold([...mensajes].reverse().find((m) => m.autor === 'clinica')?.texto ?? '')
  const clinicaPropusoHorario = /(manana|sabado|lunes|martes|miercoles|jueves|viernes|hoy)\b.*\d/.test(lastClinic)
  const clinicaDioPrecio = mensajes.some((m) => m.autor === 'clinica' && m.texto.includes('$'))
  // Una pregunta no es una confirmación, salvo que lo diga explícitamente
  const confirmaExplicito = has(last, ['me sirve', 'confirmo', 'agendame', 'me queda perfecto', 'de una'])
  const esPregunta = last.includes('?') && !confirmaExplicito

  const tratamiento =
    TREATMENTS.find((t) => t.id !== 'urgencia' && t.claves.some((k) => all.includes(k))) ??
    TREATMENTS.find((t) => t.id === 'urgencia' && t.claves.some((k) => all.includes(k))) ??
    null

  return {
    tratamiento,
    pregunta: paciente[paciente.length - 1]?.texto ?? '',
    pidePrecio: has(last, ['cuanto', 'precio', 'vale', 'costo', 'cuesta', 'valor', 'cotiza']),
    financiacion: has(all, ['cuota', 'financia', 'credito', 'pagar', 'tarjeta', 'descuento']),
    caro: has(all, ['caro', 'costoso', 'muy alto', 'no me alcanza', 'presupuesto']),
    urgencia: has(all, ['me duele', 'dolor', 'hinchad', 'sangra', 'urgente', 'urgencia', 'se me partio', 'infeccion']),
    fechaLimite: has(all, ['me caso', 'matrimonio', 'boda', 'viaje', 'grado', 'meses', 'evento', 'alcanzo']),
    miedo: has(all, ['miedo', 'me da pena', 'nervios', 'duele mucho', 'anestesia']),
    comparando: has(all, ['otras clinicas', 'en todos lados', 'comparando', 'otra clinica', 'mas barato', 'cotizacion']),
    quiereAgendar: has(last, ['cita', 'agendar', 'agenda', 'valoracion', 'reservar', 'quiero ir', 'cuando puedo']),
    aceptaHorario:
      clinicaPropusoHorario &&
      !esPregunta &&
      has(last, ['si', 'dale', 'listo', 'perfecto', 'me sirve', 'de una', 'ok', 'confirmo', 'agendame', 'sabado', 'manana', 'hoy', 'esa hora']) &&
      !has(last, ['no puedo', 'no me sirve', 'no se']),
    riesgoInasistencia: has(all, ['no voy a poder', 'no puedo ir', 'cancelar', 'se me complico', 'reprogramar', 'cambiar la cita']),
    ninos: has(all, ['hija', 'hijo', 'nino', 'nina', 'mi bebe', 'anos necesita']),
    pideUbicacion: has(last, ['donde', 'direccion', 'ubicacion', 'parqueadero', 'como llego']),
    pideHorario: has(last, ['horario', 'abren', 'atienden', 'sabado', 'domingo', 'a que hora']),
    agradece: has(last, ['gracias', 'muy amable', 'mil gracias']),
    respuestasPaciente: paciente.length,
    clinicaPropusoHorario,
    miedoAhora: has(last, ['miedo', 'nervios', 'duele mucho', 'duele', 'anestesia']),
    clinicaDioPrecio,
  }
}
