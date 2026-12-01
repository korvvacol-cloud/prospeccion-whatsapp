import { computeBusinessMetrics } from '../metrics'
import type { Conversacion } from '../../store/workspace-store'
import type { Analysis } from '../../types/schemas'

function analysis(partial: Partial<Analysis>): Analysis {
  return {
    resumen: 'r', intencion: 'precio', tratamiento: 'Implantes', etapa: 'consideracion', temperatura: 'tibio',
    puntaje: 50, razones_puntaje: [], urgencia: 'baja', sensibilidad_precio: 'media', sentimiento: 'neutral',
    objeciones: [], valor_estimado_cop: 1_000_000, riesgo_perdida: '', consejos_cierre: [], seguimiento: [], etiquetas: [],
    accion_equipo: { titulo: 't', detalle: 'd', prioridad: 'hoy' },
    respuesta: { mensaje: 'm', objetivo: 'o', tecnica: 't' },
    ...partial,
  }
}

function conv(id: string, a: Partial<Analysis> | null, via?: 'ia' | 'editado'): Conversacion {
  return {
    id, paciente: `P${id}`, persona: null, borrador: '', estado: 'idle', error: null, actualizado: 0,
    analisis: a ? analysis(a) : null,
    mensajes: via ? [{ id: `${id}m`, autor: 'clinica', texto: 'x', at: 0, via }] : [],
  }
}

describe('computeBusinessMetrics', () => {
  test('pronostica ingresos ponderados y cuenta segmentos', () => {
    const m = computeBusinessMetrics([
      conv('1', { temperatura: 'caliente', puntaje: 80, valor_estimado_cop: 4_000_000, objeciones: ['precio alto'] }, 'ia'),
      conv('2', { temperatura: 'frio', puntaje: 20, valor_estimado_cop: 1_000_000, objeciones: ['Precio alto'], tratamiento: 'limpieza' }, 'editado'),
      conv('3', { etapa: 'perdido', valor_estimado_cop: 9_000_000 }),
      conv('4', null),
    ])
    expect(m.conversaciones).toBe(4)
    expect(m.analizadas).toBe(3)
    expect(m.calientes).toBe(1)
    expect(m.frios).toBe(1)
    expect(m.valorPotencial).toBe(5_000_000) // el perdido no cuenta
    expect(m.valorPronosticado).toBe(3_200_000 + 200_000 + 4_500_000)
    expect(m.respuestasIA).toBe(1)
    expect(m.respuestasEditadas).toBe(1)
    expect(m.objeciones[0]).toEqual({ label: 'Precio alto', value: 2 })
    expect(m.porTratamiento[0].label).toBe('Implantes')
  })

  test('ordena acciones: primero "ahora", luego por puntaje, sin perdidos', () => {
    const m = computeBusinessMetrics([
      conv('a', { puntaje: 90, accion_equipo: { titulo: 'x', detalle: '', prioridad: 'hoy' } }),
      conv('b', { puntaje: 40, accion_equipo: { titulo: 'y', detalle: '', prioridad: 'ahora' } }),
      conv('c', { puntaje: 99, etapa: 'perdido' }),
    ])
    expect(m.acciones.map((a) => a.conversacion)).toEqual(['b', 'a'])
  })
})
