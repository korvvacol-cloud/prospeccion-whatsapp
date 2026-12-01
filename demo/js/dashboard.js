/* Módulo 2 · Inteligencia del negocio con datos de ejemplo (cambian según el periodo) */
(function () {
  const $ = (s) => document.querySelector(s)

  const money = (n, compact) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: compact ? 1 : 0,
      notation: compact ? 'compact' : 'standard',
    }).format(n)
  const int = (n) => new Intl.NumberFormat('es-CO').format(Math.round(n))

  // Base mensual de ejemplo; 7 y 90 días se escalan
  const SCALE = { 7: 0.24, 30: 1, 90: 3.15 }
  const BASE = {
    conversaciones: 412,
    calificados: 268,
    agendados: 131,
    asistieron: 109,
    tratamientos: 58,
    recuperados: 23,
  }
  const REVENUE = [
    ['Implantes', 98_400_000],
    ['Alineadores invisibles', 71_500_000],
    ['Diseño de sonrisa', 44_000_000],
    ['Ortodoncia', 28_800_000],
    ['Blanqueamiento', 9_100_000],
  ]
  const CHANNELS = [
    ['Anuncios de Instagram', 38, '#333a25'],
    ['Google', 24, '#9fb83a'],
    ['WhatsApp directo', 21, '#c6e05a'],
    ['Referidos', 17, '#b9b29b'],
  ]
  const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const HOURS = ['6', '8', '10', '12', '14', '16', '18', '20']
  // Intensidad relativa (0-1) por día × franja de 2 h desde las 6 a. m.
  const HEAT = [
    [0.15, 0.45, 0.5, 0.7, 0.45, 0.5, 0.75, 0.95],
    [0.1, 0.4, 0.45, 0.65, 0.4, 0.45, 0.7, 0.9],
    [0.15, 0.45, 0.5, 0.75, 0.5, 0.5, 0.8, 1],
    [0.1, 0.4, 0.45, 0.65, 0.45, 0.5, 0.7, 0.85],
    [0.1, 0.35, 0.4, 0.6, 0.4, 0.45, 0.6, 0.7],
    [0.2, 0.55, 0.65, 0.6, 0.45, 0.4, 0.5, 0.65],
    [0.25, 0.4, 0.55, 0.5, 0.35, 0.4, 0.6, 0.8],
  ]

  /** Abierto: lun-vie 8-18 y sáb 8-14 (franjas que empiezan a esas horas) */
  function isOpen(day, slot) {
    const hour = 6 + slot * 2
    if (day <= 4) return hour >= 8 && hour < 18
    if (day === 5) return hour >= 8 && hour < 14
    return false
  }

  function countUp(el, target, format) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    const dur = reduce ? 0 : 900
    function frame(t) {
      const p = dur ? Math.min(1, (t - start) / dur) : 1
      el.textContent = format(target * (1 - Math.pow(1 - p, 3)))
      if (p < 1) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function kpiCard(label, value, format, delta, feature) {
    const card = document.createElement('div')
    card.className = `kpi${feature ? ' kpi--feature' : ''}`
    const p = document.createElement('p')
    p.textContent = label
    const strong = document.createElement('strong')
    const d = document.createElement('span')
    d.className = 'delta'
    d.textContent = delta
    card.append(p, strong, d)
    countUp(strong, value, format)
    return card
  }

  function renderKpis(s) {
    const revenue = REVENUE.reduce((a, [, v]) => a + v, 0) * s
    const rate = (BASE.agendados / BASE.conversaciones) * 100
    $('.js-kpis').replaceChildren(
      kpiCard('Ingresos atribuidos', revenue, (n) => money(n, true), '↑ 31% vs. antes del sistema', true),
      kpiCard('Conversaciones atendidas', BASE.conversaciones * s, int, '100% respondidas'),
      kpiCard('Tiempo de respuesta', 3, (n) => `${n.toFixed(0)} s`, 'antes: 4 h 20 min'),
      kpiCard('Citas agendadas', BASE.agendados * s, int, `${rate.toFixed(0)}% de las conversaciones`),
      kpiCard('Recuperados por seguimiento', BASE.recuperados * s, int, 'pacientes que no habían respondido')
    )
  }

  function renderFunnel(s) {
    const rows = [
      ['Conversaciones', BASE.conversaciones],
      ['Calificados', BASE.calificados],
      ['Agendados', BASE.agendados],
      ['Asistieron', BASE.asistieron],
      ['En tratamiento', BASE.tratamientos],
    ]
    const box = $('.js-funnel')
    box.replaceChildren()
    rows.forEach(([label, value]) => {
      const row = document.createElement('div')
      row.className = 'funnel__row'
      const name = document.createElement('span')
      name.textContent = label
      const track = document.createElement('div')
      track.className = 'funnel__bar'
      const fill = document.createElement('span')
      track.appendChild(fill)
      const num = document.createElement('b')
      num.textContent = int(value * s)
      row.append(name, track, num)
      box.appendChild(row)
      requestAnimationFrame(() => (fill.style.width = `${(value / rows[0][1]) * 100}%`))
    })
  }

  function renderRevenue(s) {
    const max = REVENUE[0][1]
    const box = $('.js-revenue')
    box.replaceChildren()
    REVENUE.forEach(([label, value]) => {
      const row = document.createElement('div')
      row.className = 'bars__row'
      const top = document.createElement('div')
      top.className = 'bars__top'
      const name = document.createElement('span')
      name.textContent = label
      const amount = document.createElement('b')
      amount.textContent = money(value * s, true)
      top.append(name, amount)
      const track = document.createElement('div')
      track.className = 'bars__track'
      const fill = document.createElement('span')
      track.appendChild(fill)
      row.append(top, track)
      box.appendChild(row)
      requestAnimationFrame(() => (fill.style.width = `${(value / max) * 100}%`))
    })
  }

  function renderDonut() {
    const svg = $('.js-donut')
    const ns = 'http://www.w3.org/2000/svg'
    svg.replaceChildren()
    const legend = $('.js-legend')
    legend.replaceChildren()
    const r = 15.915 // circunferencia = 100
    let offset = 0
    const bg = document.createElementNS(ns, 'circle')
    Object.entries({ cx: 21, cy: 21, r, fill: 'none', stroke: '#f1eee3', 'stroke-width': 6 }).forEach(([k, v]) => bg.setAttribute(k, v))
    svg.appendChild(bg)
    CHANNELS.forEach(([label, pct, color]) => {
      const c = document.createElementNS(ns, 'circle')
      Object.entries({ cx: 21, cy: 21, r, fill: 'none', stroke: color, 'stroke-width': 6, 'stroke-dasharray': `${pct - 0.6} ${100 - pct + 0.6}`, 'stroke-dashoffset': -offset }).forEach(([k, v]) => c.setAttribute(k, v))
      svg.appendChild(c)
      offset += pct
      const li = document.createElement('li')
      const dot = document.createElement('i')
      dot.style.background = color
      const name = document.createElement('span')
      name.textContent = label
      const value = document.createElement('b')
      value.textContent = `${pct}%`
      li.append(dot, name, value)
      legend.appendChild(li)
    })
  }

  function renderHeat() {
    const box = $('.js-heat')
    box.replaceChildren(document.createElement('span'))
    HOURS.forEach((h) => {
      const s = document.createElement('span')
      s.textContent = `${h}h`
      box.appendChild(s)
    })
    let total = 0
    let closed = 0
    HEAT.forEach((row, d) => {
      const label = document.createElement('span')
      label.textContent = DAYS[d]
      box.appendChild(label)
      row.forEach((v, slot) => {
        const cell = document.createElement('span')
        cell.className = 'cell'
        cell.style.opacity = (0.12 + v * 0.88).toFixed(2)
        cell.title = `${DAYS[d]} ${HOURS[slot]}:00 · ${isOpen(d, slot) ? 'abierto' : 'cerrado'}`
        box.appendChild(cell)
        total += v
        if (!isOpen(d, slot)) closed += v
      })
    })
    $('.js-heat-note').textContent = `El ${Math.round((closed / total) * 100)}% de los mensajes llega cuando la clínica está cerrada. El asistente los responde igual.`
  }

  function renderInsights() {
    const items = [
      ['Oportunidad', 'Los pacientes de alineadores dejan 2,3 veces más ingresos que el promedio. Conviene subir la inversión en esos anuncios.'],
      ['Alerta', '18 pacientes cotizaron implantes y no agendaron. El seguimiento automático ya los está contactando.'],
      ['Tendencia', 'El pico de mensajes es entre 8 y 10 p. m. Antes se respondían al día siguiente; hoy se agendan esa misma noche.'],
    ]
    $('.js-insights').replaceChildren(
      ...items.map(([title, text]) => {
        const card = document.createElement('div')
        card.className = 'insight'
        const t = document.createElement('p')
        t.textContent = `🧠 ${title}`
        const p = document.createElement('p')
        p.textContent = text
        card.append(t, p)
        return card
      })
    )
  }

  function render(days) {
    const s = SCALE[days] ?? 1
    renderKpis(s)
    renderFunnel(s)
    renderRevenue(s)
  }

  window.KORVA.initDashboard = function () {
    const tabs = document.querySelectorAll('.js-period button')
    tabs.forEach((btn) =>
      btn.addEventListener('click', () => {
        tabs.forEach((b) => b.setAttribute('aria-selected', String(b === btn)))
        render(Number(btn.dataset.days))
      })
    )
    renderDonut()
    renderHeat()
    renderInsights()
    // Se anima cuando la sección entra en pantalla
    const section = document.getElementById('analiza')
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        render(30)
        io.disconnect()
      }
    }, { threshold: 0.2 })
    io.observe(section)
  }
})()
