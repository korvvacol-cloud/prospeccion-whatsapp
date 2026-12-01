import { analyzeLocally } from '../analyze'
import { nextPatientMessage } from '../patient'
import { buildReport } from '../report'
import { detectSignals, priceFromProfile, TREATMENTS } from '../signals'
import { DEFAULT_PROFILE } from '../../store/workspace-store'
import type { ChatMessageInput } from '../../types/schemas'
import { computeBusinessMetrics } from '../../utils/metrics'

const perfil = { ...DEFAULT_PROFILE, nombre: 'Oral Studio', ciudad: 'Medellín' }
const p = (texto: string): ChatMessageInput => ({ autor: 'paciente', texto })
const c = (texto: string): ChatMessageInput => ({ autor: 'clinica', texto })

describe('motor de demostración', () => {
  test('lee el precio del perfil de la clínica', () => {
    const implantes = TREATMENTS.find((t) => t.id === 'implantes')!
    expect(priceFromProfile(perfil, implantes)).toBe(2_800_000)
  })

  test('primer mensaje: detecta tratamiento, cita el precio y propone dos horarios', () => {
    const a = analyzeLocally(perfil, 'Laura Gómez', [p('Hola buenas, cuánto cuestan los implantes? me da pena sonreír')])
    expect(a.tratamiento).toBe('Implantes')
    expect(a.valor_estimado_cop).toBe(2_800_000)
    expect(a.intencion).toBe('precio')
    expect(a.respuesta.mensaje).toContain('¡Hola Laura!')
    expect(a.respuesta.mensaje).toContain('$2.800.000')
    expect(a.respuesta.mensaje).toMatch(/mañana a las 9:00 a\. m\. o el sábado/)
    expect(a.objeciones).toContain('Miedo o vergüenza')
  })

  test('urgencia: puntaje alto, acción "ahora" y respuesta prioritaria', () => {
    const a = analyzeLocally(perfil, 'Camila Torres', [p('me duele muchísimo una muela y tengo la cara hinchada')])
    expect(a.urgencia).toBe('alta')
    expect(a.temperatura).toBe('caliente')
    expect(a.accion_equipo.prioridad).toBe('ahora')
    expect(a.respuesta.mensaje).toMatch(/espacio de urgencia hoy/)
  })

  test('"sí" corto no se confunde con palabras como "sin" o "siempre"', () => {
    const s = detectSignals([c('¿Te agendo mañana a las 9:00 a. m.?'), p('siempre quedo sin tiempo')])
    expect(s.aceptaHorario).toBe(false)
    const ok = detectSignals([c('¿Te agendo mañana a las 9:00 a. m.?'), p('sí, perfecto')])
    expect(ok.aceptaHorario).toBe(true)
  })

  test('una pregunta con "ok" no cuenta como confirmar el horario', () => {
    const s = detectSignals([c('¿Te agendo mañana a las 9:00 a. m.?'), p('ok y se puede pagar a cuotas?')])
    expect(s.aceptaHorario).toBe(false)
    expect(s.financiacion).toBe(true)
  })

  test('si el paciente tiene miedo, lo tranquiliza y no repite el precio', () => {
    const a = analyzeLocally(perfil, 'Laura Gómez', [
      p('cuánto cuestan los implantes?'),
      c('Implantes: desde $2.800.000. ¿Te agendo mañana a las 9:00 a. m.?'),
      p('y eso duele mucho? me da miedo'),
    ])
    expect(a.respuesta.mensaje).toMatch(/Es totalmente normal/)
    expect(a.respuesta.mensaje).not.toContain('$2.800.000')
  })

  test('ciclo completo con paciente simulado termina en cita agendada', () => {
    const mensajes: ChatMessageInput[] = [p('Hola buenas, cuánto cuestan los implantes?')]
    let analisis = analyzeLocally(perfil, 'Laura Gómez', mensajes)
    for (let i = 0; i < 4 && analisis.etapa !== 'agendado'; i++) {
      mensajes.push(c(analisis.respuesta.mensaje))
      mensajes.push(p(nextPatientMessage('Laura Gómez', mensajes)))
      analisis = analyzeLocally(perfil, 'Laura Gómez', mensajes)
    }
    expect(analisis.etapa).toBe('agendado')
    expect(analisis.puntaje).toBeGreaterThanOrEqual(90)
    // No se despide antes de agendar
    expect(mensajes.filter((m) => m.autor === 'paciente').some((m) => /nos vemos|allá estaré/i.test(m.texto))).toBe(false)
    expect(analisis.respuesta.mensaje).toMatch(/confirmada/)
  })

  test('el informe usa las métricas reales de la demo', () => {
    const a = analyzeLocally(perfil, 'Camila', [p('me duele mucho, urgente')])
    const conv = { id: '1', paciente: 'Camila', persona: null, mensajes: [], analisis: a, borrador: '', estado: 'idle' as const, error: null, actualizado: 0 }
    const r = buildReport(perfil, computeBusinessMetrics([conv]))
    expect(r.diagnostico).toContain('Oral Studio recibió 1 conversaciones')
    expect(r.riesgos[0]).toMatch(/urgencia/)
  })
})
