/* Módulo 1 · Asistente de WhatsApp simulado (guion + detección de intención por palabras clave) */
(function () {
  const $ = (s) => document.querySelector(s)
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

  const TREATMENTS = {
    implantes: { label: 'Implantes', value: 82, price: 'desde $2.800.000 por implante (precio de ejemplo)', pitch: 'Incluye valoración con escáner 3D y plan de tratamiento sin compromiso.' },
    alineadores: { label: 'Alineadores invisibles', value: 88, price: 'desde $6.500.000 el tratamiento completo (precio de ejemplo)', pitch: 'Te mostramos en una simulación 3D cómo quedaría tu sonrisa antes de empezar.' },
    ortodoncia: { label: 'Ortodoncia', value: 70, price: 'desde $3.200.000 (precio de ejemplo)', pitch: 'Tenemos brackets estéticos y de autoligado.' },
    estetica: { label: 'Estética dental', value: 76, price: 'blanqueamiento desde $650.000 y diseño de sonrisa desde $4.000.000 (precios de ejemplo)', pitch: 'Hacemos un diseño digital de tu sonrisa para que la veas antes.' },
  }

  const INTENTS = [
    { id: 'urgencia', words: ['dolor', 'duele', 'urgencia', 'urgente', 'sangra', 'partio', 'parti', 'hinchad', 'inflamad'] },
    { id: 'implantes', words: ['implante', 'me falta un diente', 'diente perdido', 'perdi un diente'] },
    { id: 'alineadores', words: ['alineador', 'invisalign', 'invisible', 'transparente'] },
    { id: 'ortodoncia', words: ['ortodoncia', 'bracket', 'frenill', 'dientes torcidos'] },
    { id: 'estetica', words: ['blanqueamiento', 'carilla', 'diseno de sonrisa', 'estetica', 'blanquear', 'resina'] },
    { id: 'financiacion', words: ['financia', 'cuota', 'credito', 'pagar', 'tarjeta', 'descuento'] },
    // "valor" no: coincidiría con "valoración" (que es agendar)
    { id: 'precio', words: ['precio', 'cuanto', 'costo', 'cuesta', 'vale', 'cotiza'] },
    { id: 'horario', words: ['horario', 'sabado', 'domingo', 'abren', 'atienden', 'a que hora'] },
    { id: 'ubicacion', words: ['donde', 'direccion', 'ubicacion', 'parqueadero', 'como llego', 'quedan'] },
    { id: 'agendar', words: ['cita', 'agendar', 'agenda', 'valoracion', 'reservar', 'turno', 'quiero ir'] },
    { id: 'si', words: ['si', 'claro', 'dale', 'listo', 'ok', 'perfecto', 'de una', 'me interesa'] },
    { id: 'gracias', words: ['gracias', 'muy amable', 'genial'] },
    { id: 'saludo', words: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'que tal'] },
  ]

  const QUICK = {
    start: ['¿Cuánto cuesta un implante?', 'Quiero alineadores invisibles', '¿Atienden los sábados?', 'Me duele una muela 😣'],
    offered: ['Sí, quiero la valoración', '¿Tienen financiación?', '¿Dónde quedan?'],
    name: ['Me llamo Laura Gómez'],
    booked: ['¿Dónde quedan?', '¡Gracias! 🙌'],
  }

  let state
  let busy = false

  /** Palabras cortas ("si", "ok") deben coincidir completas; las largas, por prefijo (plurales) */
  function matches(text, word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const tail = word.length <= 3 ? '([^a-z]|$)' : ''
    return new RegExp(`(^|[^a-z])${escaped}${tail}`).test(text)
  }

  function detect(text) {
    const t = fold(text)
    const hit = INTENTS.find((i) => i.words.some((w) => matches(t, w)))
    return hit ? hit.id : 'otro'
  }

  const now = () => new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })

  function bubble(text, who, extraClass) {
    const el = document.createElement('div')
    el.className = `msg msg--${who}${extraClass ? ' ' + extraClass : ''}`
    el.textContent = text
    const time = document.createElement('time')
    time.textContent = now() + (who === 'out' ? ' ✓✓' : '')
    el.appendChild(time)
    $('.js-chat').appendChild(el)
    scrollChat()
    return el
  }

  function scrollChat() {
    const chat = $('.js-chat')
    chat.scrollTop = chat.scrollHeight
  }

  function logEvent(icon, title, detail, kind) {
    const list = $('.js-events')
    list.querySelector('.events__empty')?.remove()
    const li = document.createElement('li')
    if (kind) li.className = `is-${kind}`
    const ico = document.createElement('span')
    ico.className = 'ico'
    ico.textContent = icon
    const body = document.createElement('div')
    const b = document.createElement('b')
    b.textContent = title
    const small = document.createElement('span')
    small.className = 'small muted'
    small.textContent = detail
    body.append(b, small)
    li.append(ico, body)
    list.prepend(li)
  }

  function setIntent(value) {
    state.intent = Math.max(state.intent, value)
    $('.js-intent').style.width = `${state.intent}%`
  }

  function renderQuick() {
    const box = $('.js-quick')
    box.replaceChildren()
    ;(QUICK[state.stage] || QUICK.start).forEach((label) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = label
      btn.addEventListener('click', () => userSays(label))
      box.appendChild(btn)
    })
  }

  /** Muestra "escribiendo…" y luego los mensajes del bot uno a uno; devuelve cuándo apareció el primero */
  async function botSays(messages) {
    busy = true
    let firstAt = null
    $('.js-status').textContent = 'escribiendo…'
    for (const m of messages) {
      const typing = document.createElement('div')
      typing.className = 'typing'
      typing.innerHTML = '<span></span><span></span><span></span>'
      $('.js-chat').appendChild(typing)
      scrollChat()
      await wait(Math.min(1400, 500 + (m.text || '').length * 9))
      typing.remove()
      if (m.slots) renderSlots(m.text)
      else bubble(m.text, 'in', m.card ? 'msg--card' : '')
      firstAt = firstAt ?? performance.now()
    }
    $('.js-status').textContent = 'en línea'
    busy = false
    renderQuick()
    return firstAt
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : ms))

  function renderSlots(text) {
    const el = bubble(text, 'in')
    const box = document.createElement('div')
    box.className = 'slots'
    ;['Hoy 4:30 p. m.', 'Mañana 9:00 a. m.', 'Sábado 10:30 a. m.'].forEach((slot) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = slot
      btn.addEventListener('click', () => {
        if (busy || state.stage !== 'slots') return
        box.querySelectorAll('button').forEach((b) => (b.disabled = true))
        pickSlot(slot)
      })
      box.appendChild(btn)
    })
    el.insertBefore(box, el.querySelector('time'))
    scrollChat()
  }

  function pickSlot(slot) {
    state.slot = slot
    state.stage = 'name'
    bubble(slot, 'out')
    logEvent('🗓️', 'Horario elegido', slot)
    setIntent(92)
    botSays([{ text: `¡Perfecto! Te reservo ${slot}. ¿A nombre de quién agendo la cita?` }])
  }

  function treatmentReply(id) {
    const t = TREATMENTS[id]
    state.interest = id
    state.stage = 'offered'
    $('.js-interest').textContent = t.label
    setIntent(t.value - 25)
    logEvent('🏷️', `Etiquetado: ${t.label}`, 'Se guarda en la ficha del paciente para el seguimiento')
    return [
      { text: `¡Claro! Los ${t.label.toLowerCase()} en ${window.KORVA.ctx.clinic} van ${t.price}. ${t.pitch}` },
      { text: '¿Te gustaría agendar una valoración sin costo para darte el precio exacto según tu caso? 😊' },
    ]
  }

  function reply(intent, raw) {
    const clinic = window.KORVA.ctx.clinic
    if (state.stage === 'name' && intent !== 'urgencia') return confirm(raw)
    if (TREATMENTS[intent]) return treatmentReply(intent)
    switch (intent) {
      case 'urgencia':
        state.stage = 'offered'
        setIntent(95)
        $('.js-interest').textContent = 'Urgencia'
        logEvent('🚨', 'Urgencia detectada', 'Se avisó al equipo para atención prioritaria', 'alert')
        return [{ text: 'Lamento mucho que tengas dolor 😟 Ya le avisé al equipo para darte prioridad.' }, { text: 'Tenemos un espacio de urgencia hoy. ¿Quieres que te lo reserve?' }]
      case 'financiacion':
        logEvent('💳', 'Pregunta por financiación', 'Señal de alta intención de compra')
        setIntent(70)
        state.stage = 'offered'
        return [{ text: 'Sí 🙌 Manejamos pagos con tarjeta de crédito y financiación a cuotas. En la valoración te damos el plan que más te convenga.' }, { text: '¿Agendamos tu valoración sin costo?' }]
      case 'precio':
        return [{ text: '¡Con gusto! ¿Qué tratamiento te interesa? Implantes, alineadores invisibles, ortodoncia o estética dental (blanqueamiento, carillas, diseño de sonrisa).' }]
      case 'horario':
        logEvent('🕘', 'Pregunta por horarios', 'Respondida automáticamente, incluso fuera de horario')
        if (state.stage !== 'booked') state.stage = 'offered'
        return [{ text: 'Atendemos de lunes a viernes de 8:00 a. m. a 7:00 p. m. y los sábados de 8:00 a. m. a 2:00 p. m. 🙂' }, { text: '¿Te gustaría agendar una valoración?' }]
      case 'ubicacion':
        return [{ text: `Estamos en ${window.KORVA.ctx.city}. Te comparto la ubicación exacta y las indicaciones de parqueadero por aquí 📍` }]
      case 'agendar':
      case 'si':
        if (state.stage === 'booked') return [{ text: '¡Ya tienes tu cita! Si quieres cambiar el horario, solo dime 😊' }]
        state.stage = 'slots'
        setIntent(85)
        return [{ text: 'Estos son los próximos espacios disponibles para tu valoración:', slots: true }]
      case 'gracias':
        return [{ text: `¡A ti! Cualquier cosa, aquí estamos 24/7. Un abrazo de todo el equipo de ${clinic} 💚` }]
      case 'saludo':
        return [{ text: `¡Hola! 👋 Bienvenido a ${clinic}. ¿En qué te puedo ayudar? Puedo darte información de tratamientos, precios u horarios, o agendarte una cita.` }]
      default:
        logEvent('🧭', 'Pregunta abierta', 'El asistente guía la conversación hacia la cita')
        return [{ text: 'Te ayudo con eso 🙂 Para darte la mejor respuesta, ¿me cuentas qué tratamiento te interesa? Implantes, alineadores, ortodoncia o estética dental.' }]
    }
  }

  function confirm(raw) {
    const name = raw.replace(/^(me llamo|soy|mi nombre es)\s+/i, '').trim().slice(0, 40) || 'paciente'
    state.stage = 'booked'
    setIntent(100)
    logEvent('✅', 'Cita agendada', `${name} · ${state.slot} · ${TREATMENTS[state.interest]?.label ?? 'Valoración'}`, 'win')
    logEvent('🔔', 'Recordatorios programados', '24 horas y 2 horas antes de la cita, por WhatsApp')
    logEvent('📊', 'Paciente registrado en el panel', 'Origen, tratamiento e intención quedan medidos')
    return [
      { text: `✅ Cita confirmada\n${name}\n${state.slot}\nValoración${state.interest ? ' · ' + TREATMENTS[state.interest].label : ''}`, card: true },
      { text: 'Te enviaré un recordatorio un día antes y dos horas antes. ¡Te esperamos! 💚' },
    ]
  }

  async function userSays(text) {
    const clean = text.trim().slice(0, 200)
    if (!clean || busy) return
    bubble(clean, 'out')
    const started = performance.now()
    const intent = detect(clean)
    const messages = reply(intent, clean)
    if (!state.firstResponse) {
      state.firstResponse = true
      logEvent('⚡', 'Respondido al instante', 'Sin esperar a que alguien del equipo esté libre')
    }
    $('.js-quick').replaceChildren()
    const firstAt = await botSays(messages)
    $('.js-rt').textContent = `${((firstAt - started) / 1000).toFixed(1)} s`
  }

  function reset() {
    state = { stage: 'start', intent: 0, interest: null, slot: null, firstResponse: false }
    $('.js-chat').replaceChildren()
    $('.js-events').innerHTML = '<li class="events__empty">Escribe en el chat y mira cómo el sistema trabaja en segundo plano.</li>'
    $('.js-rt').textContent = '—'
    $('.js-interest').textContent = '—'
    $('.js-intent').style.width = '0'
    botSays([{ text: `¡Hola! 👋 Soy el asistente virtual de ${window.KORVA.ctx.clinic}. Respondo a cualquier hora. ¿En qué te puedo ayudar hoy?` }])
  }

  window.KORVA.initChat = function () {
    $('.js-composer').addEventListener('submit', (e) => {
      e.preventDefault()
      const input = $('.js-input')
      userSays(input.value)
      input.value = ''
    })
    $('.js-reset').addEventListener('click', () => !busy && reset())
    reset()
  }
})()
