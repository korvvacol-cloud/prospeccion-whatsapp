'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, BarChart3, Brain, Inbox, Settings } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useConversacionActiva, useWorkspace, DEFAULT_PROFILE } from '../store/workspace-store'
import { BusinessView } from './BusinessView'
import { ChatThread } from './ChatThread'
import { ConversationList } from './ConversationList'
import { IntelPanel } from './IntelPanel'
import { ProfileForm } from './ProfileForm'
import { Logo } from './ui'

type Tab = 'bandeja' | 'negocio' | 'clinica'

/** Personaliza el perfil con ?c=Clínica&ciudad=… la primera vez que se abre */
function usePrefillFromLink() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const nombre = params.get('c')?.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 80)
    const ciudad = params.get('ciudad')?.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60)
    const { perfil, perfilConfigurado } = useWorkspace.getState()
    if (!perfilConfigurado && nombre && perfil.nombre === DEFAULT_PROFILE.nombre) {
      useWorkspace.setState({ perfil: { ...perfil, nombre, ciudad: ciudad || perfil.ciudad } })
    }
  }, [])
}

function ModoToggle() {
  const { modoAutomatico, setModoAutomatico } = useWorkspace()
  return (
    <div className="flex items-center rounded-full bg-korva-cream2 p-1 text-xs font-semibold" role="radiogroup" aria-label="Modo de respuesta">
      {[false, true].map((auto) => (
        <button key={String(auto)} type="button" role="radio" aria-checked={modoAutomatico === auto}
          onClick={() => setModoAutomatico(auto)}
          className={cn('rounded-full px-3 py-1.5', modoAutomatico === auto ? 'bg-korva-olive text-korva-cream' : 'text-korva-muted')}>
          {auto ? 'Automático' : 'Copiloto'}
        </button>
      ))}
    </div>
  )
}

function Bandeja() {
  const conv = useConversacionActiva()
  const seleccionar = useWorkspace((s) => s.seleccionar)
  const [vistaMovil, setVistaMovil] = useState<'chat' | 'intel'>('chat')

  return (
    <div className="grid h-full min-h-0 md:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_380px]">
      <aside className={cn('min-h-0 border-r border-korva-cream3 bg-white', conv && 'hidden md:block')}>
        <ConversationList />
      </aside>
      {conv ? (
        <>
          <section className={cn('min-h-0 flex-col', vistaMovil === 'chat' ? 'flex' : 'hidden xl:flex')}>
            <div className="flex items-center gap-2 border-b border-korva-cream3 bg-white px-3 py-2 xl:hidden">
              <button type="button" onClick={() => seleccionar(null)} className="md:hidden" aria-label="Volver"><ArrowLeft size={18} /></button>
              <button type="button" onClick={() => setVistaMovil('intel')} className="ml-auto inline-flex items-center gap-1 rounded-full bg-korva-olive px-3 py-1 text-xs font-semibold text-korva-lime">
                <Brain size={13} /> Ver inteligencia
              </button>
            </div>
            <div className="min-h-0 flex-1"><ChatThread conv={conv} /></div>
          </section>
          <aside className={cn('min-h-0 flex-col border-l border-korva-cream3 bg-white', vistaMovil === 'intel' ? 'flex' : 'hidden xl:flex')}>
            <div className="flex items-center gap-2 border-b border-korva-cream3 px-3 py-2 xl:hidden">
              <button type="button" onClick={() => setVistaMovil('chat')} className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft size={16} /> Volver al chat</button>
            </div>
            <p className="hidden border-b border-korva-cream3 px-4 py-3 text-sm font-bold xl:block">Inteligencia del paciente</p>
            <div className="min-h-0 flex-1"><IntelPanel conv={conv} /></div>
          </aside>
        </>
      ) : (
        <div className="hidden place-items-center p-8 text-center md:grid xl:col-span-2">
          <div className="max-w-md space-y-2">
            <Brain size={36} className="mx-auto text-korva-olive5" />
            <p className="font-display text-xl font-extrabold">Así trabaja la IA con cada mensaje</p>
            <p className="text-sm text-korva-muted">Lee, segmenta, calcula la probabilidad de compra, te dice qué hacer para cerrar la venta y le responde al paciente. Pulsa <b>Llega un paciente nuevo</b> para verlo en vivo.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export function SistemaApp() {
  const [mounted, setMounted] = useState(false)
  const [tab, setTab] = useState<Tab>('bandeja')
  const perfil = useWorkspace((s) => s.perfil)
  const perfilConfigurado = useWorkspace((s) => s.perfilConfigurado)
  const seleccionar = useWorkspace((s) => s.seleccionar)
  usePrefillFromLink()
  useEffect(() => setMounted(true), [])
  if (!mounted) return <div className="min-h-screen bg-korva-cream" />

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'bandeja', label: 'Bandeja', icon: <Inbox size={16} /> },
    { id: 'negocio', label: 'Negocio', icon: <BarChart3 size={16} /> },
    { id: 'clinica', label: 'Mi clínica', icon: <Settings size={16} /> },
  ]

  return (
    <div className="flex h-[100dvh] flex-col bg-korva-cream text-korva-ink">
      <header className="flex flex-wrap items-center gap-3 border-b border-korva-cream3 bg-korva-cream px-4 py-2">
        <Logo />
        <span className="rounded-full bg-korva-lime px-2 py-0.5 text-[10px] font-bold uppercase text-korva-olive9">Beta</span>
        <span className="hidden truncate text-sm font-semibold text-korva-muted sm:block">{perfil.nombre}</span>
        <nav className="order-3 flex w-full gap-1 sm:order-none sm:ml-auto sm:w-auto" aria-label="Secciones">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={cn('inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold sm:flex-none',
                tab === t.id ? 'bg-korva-olive text-korva-cream' : 'text-korva-muted hover:bg-korva-cream2')}>
              {t.icon}{t.label}
            </button>
          ))}
        </nav>
        <ModoToggle />
      </header>

      <p className="bg-korva-lime/30 px-4 py-1.5 text-center text-[11px] text-korva-olive">
        Versión demo gratuita. La versión contratada se conecta a tu WhatsApp y usa IA entrenada con los datos de tu clínica.
      </p>

      {!perfilConfigurado && tab === 'bandeja' && (
        <button type="button" onClick={() => setTab('clinica')} className="bg-korva-olive px-4 py-2 text-left text-xs text-korva-cream">
          Las respuestas usan precios y horarios de ejemplo. <b className="text-korva-lime underline">Configura tu clínica</b> para que la IA hable con tus datos reales.
        </button>
      )}

      <main className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'bandeja' && <Bandeja />}
        {tab === 'negocio' && <BusinessView onOpen={(id) => { seleccionar(id); setTab('bandeja') }} />}
        {tab === 'clinica' && <ProfileForm onSaved={() => setTab('bandeja')} />}
      </main>
    </div>
  )
}
