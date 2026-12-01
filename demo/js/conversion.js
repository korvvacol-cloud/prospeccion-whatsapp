/* Módulo 3 · Calculadora de ingresos y secuencia de seguimiento automático */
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

  /**
   * Pacientes y dinero extra por mes. El sistema sube el % de agendamiento
   * en "uplift" (relativo), con tope de 95%.
   */
  function compute({ leads, rate, close, ticket, uplift }) {
    const today = leads * (rate / 100) * (close / 100)
    const newRate = Math.min(95, rate * (1 + uplift / 100))
    const withSystem = leads * (newRate / 100) * (close / 100)
    const extraPatients = withSystem - today
    return { extraPatients, extraMonth: extraPatients * ticket, newRate }
  }

  function readForm(form) {
    const get = (name) => Number(form.elements[name].value)
    return { leads: get('leads'), rate: get('rate'), close: get('close'), ticket: get('ticket'), uplift: get('uplift') }
  }

  function update(form) {
    const v = readForm(form)
    $('.js-out-leads').textContent = int(v.leads)
    $('.js-out-rate').textContent = `${v.rate}%`
    $('.js-out-close').textContent = `${v.close}%`
    $('.js-out-ticket').textContent = money(v.ticket)
    $('.js-out-uplift').textContent = `+${v.uplift}%`
    const r = compute(v)
    $('.js-extra-patients').textContent = `+${r.extraPatients.toFixed(1).replace('.', ',')}`
    $('.js-extra-month').textContent = money(r.extraMonth, r.extraMonth >= 10_000_000)
    $('.js-extra-year').textContent = `≈ ${money(r.extraMonth * 12, true)} al año · el agendamiento pasa de ${v.rate}% a ${r.newRate.toFixed(0)}%`
  }

  function renderTimeline() {
    const clinic = window.KORVA.ctx.clinic
    const steps = [
      ['Segundo 0', 'Respuesta inmediata', `¡Hola! Soy el asistente de ${clinic}. ¿Qué tratamiento te interesa? 😊`],
      ['+1 hora', 'Si no responde', 'Te dejo por aquí las opciones de valoración sin costo de esta semana 🗓️'],
      ['+1 día', 'Resuelve objeciones', '¿Te ayudaría conocer nuestras opciones de financiación a cuotas? 💳'],
      ['+3 días', 'Prueba social', 'Mira el antes y después de un paciente con un caso como el tuyo ✨'],
      ['Cita', 'Recordatorios', 'Te esperamos mañana a las 9:00 a. m. ¿Confirmas tu asistencia? ✅'],
    ]
    $('.js-timeline').replaceChildren(
      ...steps.map(([when, title, msg]) => {
        const li = document.createElement('li')
        li.className = 'reveal'
        const w = document.createElement('p')
        w.className = 'when'
        w.textContent = when
        const h = document.createElement('h4')
        h.textContent = title
        const b = document.createElement('p')
        b.className = 'bubble'
        b.textContent = msg
        li.append(w, h, b)
        return li
      })
    )
  }

  window.KORVA.computeConversion = compute
  window.KORVA.initConversion = function () {
    const form = $('.js-calc')
    form.addEventListener('input', () => update(form))
    form.addEventListener('submit', (e) => e.preventDefault())
    update(form)
    renderTimeline()
  }
})()
