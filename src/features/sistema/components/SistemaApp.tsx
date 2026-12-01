'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, BarChart3, Brain, CalendarCheck, Inbox, MessageSquareText, ScanSearch, Settings, Sparkles } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { useCiclo } from '../hooks/useCiclo'
import { useConversacionActiva, useWorkspace, DEFAULT_PROFILE } from '../store/workspace-store'
import { BusinessView } from './BusinessView'
import { ChatThread } from './ChatThread'
import { ConversationList } from './ConversationList'
import { IntelPanel } from './IntelPanel'
import { ProfileForm } from './ProfileForm'
import { KButton, Logo, PRODUCT_NAME } from './ui'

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
    <div className="flex items-center rounded-full border border-dent-line bg-white/70 p-1 text-xs font-semibold shadow-sm" role="radiogroup" aria-label="Modo de respuesta">
      {[false, true].map((auto) => (
        <button key={String(auto)} type="button" role="radio" aria-checked={modoAutomatico === auto}
          onClick={() => setModoAutomatico(auto)}
          className={cn('rounded-full px-3 py-1.5 transition-all',
            modoAutomatico === auto ? 'bg-gradient-to-r from-dent-blue to-dent-navy7 text-white shadow' : 'text-dent-muted hover:text-dent-navy')}>
          {auto ? 'Automático' : 'Copiloto'}
        </button>
      ))}
    </div>
  )
}

const PASOS = [
  { icon: MessageSquareText, titulo: 'Recibe', texto: 'Cada mensaje de WhatsApp entra a una sola bandeja, de día o de noche.' },
  { icon: ScanSearch, titulo: 'Analiza', texto: 'Detecta tratamiento, urgencia, objeciones y la probabilidad de compra.' },
  { icon: Sparkles, titulo: 'Responde', texto: 'Redacta la respuesta ideal con tus precios y propone horarios.' },
  { icon: CalendarCheck, titulo: 'Convierte', texto: 'Te dice qué hacer para cerrar y hace el seguimiento hasta la cita.' },
]

function Bienvenida() {
  const { nuevoPacienteSimulado } = useCiclo()
  const nombre = useWorkspace((s) => s.perfil.nombre)
  return (
    <div className="grid h-full place-items-center overflow-y-auto p-6">
      <div className="w-full max-w-2xl animate-fade-up">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-dent-navy via-dent-navy7 to-dent-blue p-8 text-white shadow-2xl shadow-blue-900/30">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-dent-accent/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-sky-300/20 blur-3xl" />
          <p className="relative text-xs font-semibold uppercase tracking-[.2em] text-sky-200">{PRODUCT_NAME} para {nombre}</p>
          <h2 className="relative mt-3 font-display text-3xl font-extrabold leading-tight md:text-4xl">
            Convierte cada mensaje en un paciente agendado
          </h2>
          <p className="relative mt-3 max-w-lg text-sm text-sky-100/90">
            Mira en vivo cómo el sistema atiende a un paciente, te dice cómo cerrarlo y lo lleva hasta la cita.
          </p>
          <KButton variant="lime" className="relative mt-6 px-6 py-3 text-base" onClick={() => nuevoPacienteSimulado()}>
            <Sparkles size={18} /> Recibir un paciente de prueba
          </KButton>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map(({ icon: Icon, titulo, texto }, i) => (
            <div key={titulo} className="animate-fade-up rounded-2xl border border-dent-line bg-white/80 p-4 shadow-sm backdrop-blur" style={{ animationDelay: `${120 + i * 90}ms` }}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-dent-bg2 text-dent-blue"><Icon size={18} /></span>
              <p className="mt-3 font-display font-extrabold text-dent-ink">{i + 1}. {titulo}</p>
              <p className="mt-1 text-xs leading-relaxed text-dent-muted">{texto}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Bandeja() {
  const conv = useConversacionActiva()
  const seleccionar = useWorkspace((s) => s.seleccionar)
  const [vistaMovil, setVistaMovil] = useState<'chat' | 'intel'>('chat')

  return (
    <div className="grid h-full min-h-0 md:grid-cols-[290px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)_390px]">
      <aside className={cn('min-h-0 border-r border-dent-line bg-white/80 backdrop-blur', conv && 'hidden md:block')}>
        <ConversationList />
      </aside>
      {conv ? (
        <>
          <section className={cn('min-h-0 flex-col', vistaMovil === 'chat' ? 'flex' : 'hidden xl:flex')}>
            <div className="flex items-center gap-2 border-b border-dent-line bg-white px-3 py-2 xl:hidden">
              <button type="button" onClick={() => seleccionar(null)} className="md:hidden" aria-label="Volver"><ArrowLeft size={18} /></button>
              <button type="button" onClick={() => setVistaMovil('intel')} className="ml-auto inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-dent-blue to-dent-navy7 px-3 py-1 text-xs font-semibold text-white shadow">
                <Brain size={13} /> Ver análisis
              </button>
            </div>
            <div className="min-h-0 flex-1"><ChatThread conv={conv} /></div>
          </section>
          <aside className={cn('min-h-0 flex-col border-l border-dent-line bg-white/90 backdrop-blur', vistaMovil === 'intel' ? 'flex' : 'hidden xl:flex')}>
            <div className="flex items-center gap-2 border-b border-dent-line px-3 py-2 xl:hidden">
              <button type="button" onClick={() => setVistaMovil('chat')} className="inline-flex items-center gap-1 text-sm font-semibold"><ArrowLeft size={16} /> Volver al chat</button>
            </div>
            <p className="hidden items-center gap-2 border-b border-dent-line px-4 py-3 text-sm font-bold text-dent-navy xl:flex">
              <Brain size={16} className="text-dent-blue" /> Análisis del paciente
            </p>
            <div className="min-h-0 flex-1"><IntelPanel conv={conv} /></div>
          </aside>
        </>
      ) : (
        <div className="hidden md:block xl:col-span-2"><Bienvenida /></div>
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
  if (!mounted) return <div className="min-h-screen bg-dent-bg" />

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'bandeja', label: 'Bandeja', icon: <Inbox size={16} /> },
    { id: 'negocio', label: 'Negocio', icon: <BarChart3 size={16} /> },
    { id: 'clinica', label: 'Mi clínica', icon: <Settings size={16} /> },
  ]

  return (
    <div className="flex h-[100dvh] flex-col bg-dent-bg bg-[radial-gradient(1200px_500px_at_100%_-10%,rgba(56,189,248,.16),transparent),radial-gradient(900px_500px_at_-10%_110%,rgba(31,111,214,.10),transparent)] text-dent-ink">
      <header className="relative z-10 flex flex-wrap items-center gap-3 border-b border-dent-line/80 bg-white/70 px-4 py-2.5 backdrop-blur-xl">
        <Logo />
        <span className="rounded-full bg-gradient-to-r from-dent-accent to-dent-blue px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Demo</span>
        <span className="hidden truncate border-l border-dent-line pl-3 text-sm font-semibold text-dent-muted sm:block">{perfil.nombre}</span>
        <nav className="order-3 flex w-full gap-1 rounded-full bg-dent-bg2/80 p-1 sm:order-none sm:ml-auto sm:w-auto" aria-label="Secciones">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={cn('inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all sm:flex-none',
                tab === t.id ? 'bg-white text-dent-navy shadow-sm' : 'text-dent-muted hover:text-dent-navy')}>
              {t.icon}{t.label}
            </button>
          ))}
        </nav>
        <ModoToggle />
      </header>

      <p className="bg-gradient-to-r from-dent-navy to-dent-navy7 px-4 py-1.5 text-center text-[11px] text-sky-100">
        Demo gratuita de {PRODUCT_NAME}. La versión completa se conecta a tu WhatsApp y aprende de tu clínica.
        {!perfilConfigurado && (
          <button type="button" onClick={() => setTab('clinica')} className="ml-2 font-semibold text-dent-accent underline underline-offset-2">
            Pon tus precios reales →
          </button>
        )}
      </p>

      <main className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'bandeja' && <Bandeja />}
        {tab === 'negocio' && <BusinessView onOpen={(id) => { seleccionar(id); setTab('bandeja') }} />}
        {tab === 'clinica' && <ProfileForm onSaved={() => setTab('bandeja')} />}
      </main>
    </div>
  )
}
