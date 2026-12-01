'use client'

import { useState } from 'react'
import { useWorkspace } from '../store/workspace-store'
import { clinicProfileSchema, type ClinicProfile } from '../types/schemas'
import { Card, KButton } from './ui'

const CAMPOS: { key: keyof ClinicProfile; label: string; hint: string; rows?: number; max: number }[] = [
  { key: 'nombre', label: 'Nombre de la clínica', hint: '', max: 80 },
  { key: 'ciudad', label: 'Ciudad', hint: '', max: 60 },
  { key: 'tratamientos', label: 'Tratamientos y precios', hint: 'La IA solo dará los precios que pongas aquí.', rows: 4, max: 1500 },
  { key: 'horarios', label: 'Horarios de atención', hint: '', rows: 2, max: 300 },
  { key: 'diferenciales', label: 'Lo que los hace diferentes', hint: 'Tecnología, especialistas, financiación, garantías…', rows: 3, max: 600 },
  { key: 'objetivo', label: 'Objetivo de cada conversación', hint: 'Ej: agendar una valoración gratuita.', max: 200 },
]

export function ProfileForm({ onSaved }: { onSaved: () => void }) {
  const { perfil, setPerfil, reiniciar } = useWorkspace()
  const [form, setForm] = useState<ClinicProfile>(perfil)
  const [error, setError] = useState('')
  const set = (key: keyof ClinicProfile, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const guardar = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = clinicProfileSchema.safeParse(form)
    if (!parsed.success) return setError('Revisa el nombre de la clínica y la longitud de los campos.')
    setPerfil(parsed.data)
    onSaved()
  }

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-6">
      <Card className="p-6">
        <h2 className="font-display text-xl font-extrabold">Tu clínica</h2>
        <p className="mt-1 text-sm text-korva-muted">La IA usa esta información para responder como tu equipo y para calcular el valor de cada paciente.</p>
        <form onSubmit={guardar} className="mt-5 space-y-4">
          {CAMPOS.map((c) => (
            <label key={c.key} className="block space-y-1">
              <span className="text-sm font-semibold">{c.label}</span>
              {c.rows ? (
                <textarea rows={c.rows} maxLength={c.max} value={form[c.key]} onChange={(e) => set(c.key, e.target.value)}
                  className="w-full rounded-lg border border-korva-cream3 bg-korva-cream p-3 text-sm outline-none focus:border-korva-olive5" />
              ) : (
                <input maxLength={c.max} value={form[c.key]} onChange={(e) => set(c.key, e.target.value)}
                  className="w-full rounded-lg border border-korva-cream3 bg-korva-cream px-3 py-2 text-sm outline-none focus:border-korva-olive5" />
              )}
              {c.hint && <span className="text-xs text-korva-muted">{c.hint}</span>}
            </label>
          ))}
          <label className="block space-y-1">
            <span className="text-sm font-semibold">Tono con los pacientes</span>
            <select value={form.tono} onChange={(e) => set('tono', e.target.value)}
              className="w-full rounded-lg border border-korva-cream3 bg-korva-cream px-3 py-2 text-sm">
              <option value="cercano">Cercano y cálido</option>
              <option value="profesional">Profesional</option>
              <option value="premium">Premium / exclusivo</option>
            </select>
          </label>
          {error && <p className="text-sm text-korva-coral">{error}</p>}
          <div className="flex flex-wrap gap-2 pt-2">
            <KButton type="submit">Guardar y volver a la bandeja</KButton>
            <KButton variant="ghost" onClick={() => { if (window.confirm('¿Borrar todas las conversaciones de prueba?')) reiniciar() }}>
              Borrar conversaciones de prueba
            </KButton>
          </div>
        </form>
      </Card>
    </div>
  )
}
