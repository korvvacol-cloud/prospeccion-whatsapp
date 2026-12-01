/**
 * Esquemas del sistema KORVA (beta). Se usa zod/v4 porque el helper de
 * salidas estructuradas del SDK de Anthropic lo requiere.
 */
import { z } from 'zod/v4'

// ---------------------------------------------------------------- Entradas
export const clinicProfileSchema = z.object({
  nombre: z.string().trim().min(1).max(80),
  ciudad: z.string().trim().max(60),
  tratamientos: z.string().trim().max(1500),
  horarios: z.string().trim().max(300),
  diferenciales: z.string().trim().max(600),
  tono: z.enum(['cercano', 'profesional', 'premium']),
  objetivo: z.string().trim().max(200),
})
export type ClinicProfile = z.infer<typeof clinicProfileSchema>

export const chatMessageSchema = z.object({
  autor: z.enum(['paciente', 'clinica']),
  texto: z.string().trim().min(1).max(1200),
})
export type ChatMessageInput = z.infer<typeof chatMessageSchema>

export const analyzeRequestSchema = z.object({
  perfil: clinicProfileSchema,
  paciente: z.string().trim().max(60),
  mensajes: z.array(chatMessageSchema).min(1).max(30),
})

export const patientRequestSchema = z.object({
  perfil: clinicProfileSchema,
  persona: z.string().trim().max(400),
  mensajes: z.array(chatMessageSchema).min(1).max(30),
})

export const reportRequestSchema = z.object({
  perfil: clinicProfileSchema,
  metricas: z.record(z.string(), z.union([z.number(), z.string()])),
  casos: z
    .array(
      z.object({
        resumen: z.string().max(400),
        tratamiento: z.string().max(80),
        temperatura: z.string().max(20),
        etapa: z.string().max(30),
        objeciones: z.array(z.string().max(120)).max(6),
        valor: z.number(),
      })
    )
    .max(40),
})

// ---------------------------------------------------------------- Salidas de la IA
export const analysisSchema = z.object({
  resumen: z.string().describe('Qué quiere el paciente y en qué punto está, en 1-2 frases'),
  intencion: z.enum(['agendar', 'precio', 'urgencia', 'comparando', 'objecion', 'informacion', 'otro']),
  tratamiento: z.string().describe('Tratamiento de interés, o "Sin definir"'),
  etapa: z.enum(['descubrimiento', 'consideracion', 'decision', 'agendado', 'perdido']),
  temperatura: z.enum(['caliente', 'tibio', 'frio']),
  puntaje: z.number().describe('0 a 100: probabilidad de convertirse en paciente'),
  razones_puntaje: z.array(z.string()).describe('2 a 4 señales que justifican el puntaje'),
  urgencia: z.enum(['alta', 'media', 'baja']),
  sensibilidad_precio: z.enum(['alta', 'media', 'baja']),
  sentimiento: z.enum(['positivo', 'neutral', 'negativo']),
  objeciones: z.array(z.string()),
  valor_estimado_cop: z.number().describe('Valor del tratamiento probable en pesos colombianos'),
  riesgo_perdida: z.string().describe('Por qué se podría perder este paciente'),
  accion_equipo: z.object({
    titulo: z.string(),
    detalle: z.string(),
    prioridad: z.enum(['ahora', 'hoy', 'esta_semana']),
  }),
  consejos_cierre: z.array(z.string()).describe('2 a 3 consejos concretos para asegurar la venta'),
  seguimiento: z.array(
    z.object({
      cuando: z.string().describe('Ej: "En 2 horas si no responde", "Mañana 9 a. m."'),
      canal: z.enum(['whatsapp', 'llamada']),
      objetivo: z.string(),
      mensaje: z.string(),
    })
  ),
  etiquetas: z.array(z.string()),
  respuesta: z.object({
    mensaje: z.string().describe('Respuesta de WhatsApp para el paciente'),
    objetivo: z.string().describe('Qué busca lograr esta respuesta'),
    tecnica: z.string().describe('Técnica comercial aplicada'),
  }),
})
export type Analysis = z.infer<typeof analysisSchema>

export const patientTurnSchema = z.object({
  mensaje: z.string().describe('Siguiente mensaje del paciente'),
})

export const reportSchema = z.object({
  diagnostico: z.string(),
  mensaje_clave: z.string().describe('La idea más importante para el dueño, en una frase'),
  oportunidades: z.array(
    z.object({ titulo: z.string(), detalle: z.string(), impacto: z.enum(['alto', 'medio', 'bajo']) })
  ),
  riesgos: z.array(z.string()),
  acciones_semana: z.array(z.string()),
})
export type BusinessReport = z.infer<typeof reportSchema>
