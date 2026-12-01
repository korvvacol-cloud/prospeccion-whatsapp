/* Personalización por enlace: ?c=Clínica&d=Dr.%20Nombre&ciudad=Medellín&w=573001234567
 * Todo se inserta con textContent (nunca innerHTML): el enlace lo puede editar cualquiera. */
(function () {
  const cfg = window.KORVA_CONFIG
  const params = new URLSearchParams(window.location.search)

  function clean(value, max) {
    if (!value) return ''
    return value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max)
  }

  const clinic = clean(params.get('c') || params.get('clinica'), 60)
  const doctor = clean(params.get('d') || params.get('doctor'), 60)
  const city = clean(params.get('ciudad'), 40)
  const phone = (params.get('w') || cfg.whatsapp || '').replace(/\D/g, '').slice(0, 15)

  const ctx = {
    clinic: clinic || cfg.defaultClinic,
    hasClinic: Boolean(clinic),
    doctor,
    city: city || cfg.defaultCity,
    phone,
  }

  function ctaUrl() {
    const text = cfg.ctaMessage.replace('{clinica}', ctx.hasClinic ? ctx.clinic : 'mi clínica')
    const base = ctx.phone ? `https://wa.me/${ctx.phone}` : 'https://wa.me/'
    return `${base}?text=${encodeURIComponent(text)}`
  }

  function apply() {
    document.querySelectorAll('.js-clinic').forEach((el) => (el.textContent = ctx.clinic))
    const initial = document.querySelector('.js-clinic-initial')
    if (initial) initial.textContent = (ctx.hasClinic ? ctx.clinic : 'Clínica').charAt(0).toUpperCase()
    document.querySelectorAll('.js-cta').forEach((a) => {
      a.href = ctaUrl()
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    })
    if (ctx.hasClinic) {
      document.title = `Sistema de conversión para ${ctx.clinic} · KORVA`
      const title = document.querySelector('.js-clinic-title')
      if (title) title.textContent = ctx.clinic
    }
  }

  window.KORVA = { ctx, applyPersonalization: apply }
})()
