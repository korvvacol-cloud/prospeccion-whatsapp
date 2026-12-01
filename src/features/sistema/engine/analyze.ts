/**
 * Motor de demostración · Paso 2: segmentar, puntuar y asesorar al equipo.
 * Reglas comerciales fijas (sin IA de pago); la versión contratada usa IA real.
 */
import type { Analysis, ChatMessageInput, ClinicProfile } from '../types/schemas'
import { buildReply } from './reply'
import { detectSignals, priceFromProfile, type Signals } from './signals'

type Situacion = 'agendado' | 'urgencia' | 'inasistencia' | 'fecha' | 'precio' | 'comparando' | 'ninos' | 'upsell' | 'general'

function situacion(s: Signals): Situacion {
  if (s.aceptaHorario) return 'agendado'
  if (s.urgencia) return 'urgencia'
  if (s.riesgoInasistencia) return 'inasistencia'
  if (s.fechaLimite) return 'fecha'
  if (s.financiacion || s.caro) return 'precio'
  if (s.comparando) return 'comparando'
  if (s.ninos) return 'ninos'
  if (s.tratamiento?.id === 'limpieza') return 'upsell'
  return 'general'
}

function puntaje(s: Signals, sit: Situacion): number {
  if (sit === 'agendado') return 92
  let p = 30
  if (s.tratamiento) p += 15
  if (s.pidePrecio) p += 8
  if (s.quiereAgendar) p += 20
  if (s.urgencia) p += 30
  if (s.fechaLimite) p += 18
  if (s.financiacion) p += 6
  if (s.comparando) p -= 8
  if (s.caro) p -= 6
  if (s.riesgoInasistencia) p -= 10
  p += Math.min(15, (s.respuestasPaciente - 1) * 6)
  return Math.max(8, Math.min(95, p))
}

const RAZONES: [keyof Signals, string][] = [
  ['urgencia', 'Tiene dolor o una urgencia: necesita atención pronto'],
  ['fechaLimite', 'Tiene una fecha límite que lo obliga a decidir'],
  ['quiereAgendar', 'Pidió una cita por iniciativa propia'],
  ['pidePrecio', 'Pregunta precio: está evaluando hacerlo'],
  ['financiacion', 'Pregunta por formas de pago: piensa en cómo pagarlo'],
  ['comparando', 'Está comparando con otras clínicas'],
  ['caro', 'Siente que el tratamiento es caro'],
  ['miedo', 'Tiene miedo o vergüenza: necesita confianza'],
  ['riesgoInasistencia', 'Puede no asistir a la cita'],
]

const ACCION: Record<Situacion, Analysis['accion_equipo']> = {
  agendado: { titulo: 'Confirmar y blindar la cita', detalle: 'Envía la ubicación y el recordatorio. Un día antes, confirma por WhatsApp para evitar inasistencias.', prioridad: 'hoy' },
  urgencia: { titulo: 'Llamar al paciente ya', detalle: 'Es una urgencia: llámalo en los próximos minutos y dale el primer espacio disponible hoy. Quien atiende la urgencia se queda con el tratamiento completo.', prioridad: 'ahora' },
  inasistencia: { titulo: 'Reprogramar antes de perderlo', detalle: 'Ofrécele dos horarios fáciles (temprano o sábado) y confírmalo hoy mismo. Un paciente que reprograma sigue en el embudo.', prioridad: 'ahora' },
  fecha: { titulo: 'Agendar esta semana', detalle: 'Su fecha límite juega a favor: muéstrale que si empieza ya, llega a tiempo. Proponle la valoración en los próximos 2-3 días.', prioridad: 'hoy' },
  precio: { titulo: 'Presentar opciones de pago', detalle: 'Habla de cuotas antes que de descuentos y lleva la conversación a la valoración, donde se ve el valor real del tratamiento.', prioridad: 'hoy' },
  comparando: { titulo: 'Diferenciarse, no bajar el precio', detalle: 'Destaca lo que solo ustedes ofrecen y propón la valoración sin costo para que compare con información, no solo con precios.', prioridad: 'hoy' },
  ninos: { titulo: 'Dar confianza a la familia', detalle: 'Cuéntale la experiencia con niños e invita a ambos padres a la valoración: deciden juntos.', prioridad: 'hoy' },
  upsell: { titulo: 'Agendar la limpieza y valorar más', detalle: 'La limpieza es la puerta de entrada: en la cita haz una valoración completa, puede necesitar un tratamiento de mayor valor.', prioridad: 'esta_semana' },
  general: { titulo: 'Llevarlo a la valoración', detalle: 'Responde su duda y propón dos horarios concretos para la valoración gratuita.', prioridad: 'hoy' },
}

const CONSEJOS: Record<Situacion, string[]> = {
  agendado: ['Envía recordatorio 24 h y 2 h antes', 'Recíbelo puntual: la primera impresión cierra el tratamiento', 'En la valoración, entrega el plan por escrito con opciones de pago'],
  urgencia: ['Prioriza atenderlo hoy aunque sea un espacio corto', 'Después de aliviar el dolor, presenta el plan completo', 'Haz seguimiento al día siguiente para ver cómo sigue'],
  inasistencia: ['No lo dejes "para después": reprograma en el mismo chat', 'Ofrece horarios fuera de oficina', 'Confirma un día antes'],
  fecha: ['Usa su fecha como motivación, sin presionar', 'Muestra un cronograma claro del tratamiento', 'Agenda la valoración esta misma semana'],
  precio: ['Habla de valor por cuota mensual, no del total', 'Evita descuentos inmediatos: primero muestra el valor', 'Ofrece la valoración gratuita como siguiente paso sin compromiso'],
  comparando: ['No compitas por precio: compite por confianza', 'Comparte un caso de éxito parecido', 'Invítalo a conocer la clínica'],
  ninos: ['Habla del trato especial a niños', 'Invita a los dos padres', 'Explica el tratamiento por etapas y su costo total'],
  upsell: ['Agenda rápido: es una decisión fácil', 'En la cita revisa desgaste y estética', 'Presenta tratamientos complementarios con cuotas'],
  general: ['Responde rápido: el que responde primero suele ganar', 'Propón siempre dos horarios concretos', 'Si no responde, haz seguimiento en pocas horas'],
}

const RIESGO: Record<Situacion, string> = {
  agendado: 'Que no asista a la cita si no recibe recordatorios.',
  urgencia: 'Si no lo atienden hoy, irá a la primera clínica que le responda.',
  inasistencia: 'Si no se reprograma hoy, lo más probable es que no vuelva.',
  fecha: 'Si decide tarde, no alcanzará y elegirá otra opción más rápida.',
  precio: 'Que se vaya por precio a una clínica más barata sin conocer el valor de la tuya.',
  comparando: 'Que elija a quien le responda más rápido o más barato.',
  ninos: 'Que la decisión se demore si solo uno de los padres tiene la información.',
  upsell: 'Que solo haga la limpieza y no descubra que necesita más.',
  general: 'Que se enfríe si no recibe una propuesta concreta pronto.',
}

function seguimiento(sit: Situacion, nombre: string, clinica: string): Analysis['seguimiento'] {
  if (sit === 'agendado') {
    return [
      { cuando: '1 día antes de la cita', canal: 'whatsapp', objetivo: 'Confirmar asistencia', mensaje: `Hola ${nombre}, te recordamos tu cita de mañana en ${clinica}. ¿Nos confirmas tu asistencia? 😊` },
      { cuando: '2 horas antes', canal: 'whatsapp', objetivo: 'Evitar inasistencia', mensaje: `${nombre}, te esperamos en 2 horas. Si necesitas la ubicación, aquí estamos.` },
    ]
  }
  return [
    { cuando: sit === 'urgencia' ? 'En 15 minutos si no responde' : 'En 2 horas si no responde', canal: sit === 'urgencia' ? 'llamada' : 'whatsapp', objetivo: 'No dejar enfriar la conversación', mensaje: `Hola ${nombre}, ¿pudiste ver los horarios que te compartí? Con gusto te aparto el que te quede mejor.` },
    { cuando: 'Mañana a las 9:00 a. m.', canal: 'whatsapp', objetivo: 'Resolver dudas y objeciones', mensaje: `${nombre}, muchas personas tienen la misma duda que tú. En la valoración te explicamos todo sin compromiso. ¿Te agendo?` },
    { cuando: 'En 3 días', canal: 'whatsapp', objetivo: 'Último intento con valor', mensaje: `Hola ${nombre}, te comparto el caso de un paciente con una situación parecida a la tuya ✨ ¿Te gustaría un resultado así?` },
  ]
}

export function analyzeLocally(perfil: ClinicProfile, paciente: string, mensajes: ChatMessageInput[]): Analysis {
  const s = detectSignals(mensajes)
  const sit = situacion(s)
  const p = puntaje(s, sit)
  const nombre = paciente.split(' ')[0] || 'Hola'
  const t = s.tratamiento
  const valor = t ? priceFromProfile(perfil, t) ?? t.defaultValor : 1_500_000
  const razones = RAZONES.filter(([k]) => s[k]).map(([, r]) => r)

  return {
    resumen: `${nombre} ${t ? `está interesado en ${t.nombre.toLowerCase()}` : 'pide información'}${s.urgencia ? ' y tiene una urgencia' : ''}${s.fechaLimite ? ' con una fecha límite' : ''}${sit === 'agendado' ? '. Ya aceptó un horario' : ''}.`,
    intencion: sit === 'agendado' || s.quiereAgendar ? 'agendar' : s.urgencia ? 'urgencia' : s.comparando ? 'comparando' : s.caro ? 'objecion' : s.pidePrecio ? 'precio' : 'informacion',
    tratamiento: t?.nombre ?? 'Sin definir',
    etapa: sit === 'agendado' ? 'agendado' : s.quiereAgendar || s.urgencia || s.fechaLimite ? 'decision' : s.pidePrecio || s.financiacion ? 'consideracion' : 'descubrimiento',
    temperatura: p >= 70 ? 'caliente' : p >= 45 ? 'tibio' : 'frio',
    puntaje: p,
    razones_puntaje: razones.length ? razones.slice(0, 4) : ['Primer contacto: aún hay poca información'],
    urgencia: s.urgencia ? 'alta' : s.fechaLimite ? 'media' : 'baja',
    sensibilidad_precio: s.caro || s.comparando ? 'alta' : s.financiacion ? 'media' : 'baja',
    sentimiento: s.urgencia || s.caro ? 'negativo' : s.agradece || sit === 'agendado' ? 'positivo' : 'neutral',
    objeciones: [s.caro && 'Precio alto', s.comparando && 'Compara con otras clínicas', s.miedo && 'Miedo o vergüenza', s.riesgoInasistencia && 'Falta de tiempo'].filter((x): x is string => Boolean(x)),
    valor_estimado_cop: valor,
    riesgo_perdida: RIESGO[sit],
    accion_equipo: ACCION[sit],
    consejos_cierre: CONSEJOS[sit],
    seguimiento: seguimiento(sit, nombre, perfil.nombre),
    etiquetas: [...new Set([t?.id, sit !== 'general' ? sit : null, s.miedo ? 'miedo' : null])].filter((x): x is string => Boolean(x)),
    respuesta: buildReply(perfil, nombre, s, sit),
  }
}

export type { Situacion }
