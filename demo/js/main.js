/* Arranque de la demo */
(function () {
  function revealOnScroll() {
    const items = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }),
      { threshold: 0.12 }
    )
    items.forEach((el) => io.observe(el))
  }

  document.addEventListener('DOMContentLoaded', () => {
    const k = window.KORVA
    k.applyPersonalization()
    k.initConversion() // crea elementos .reveal de la línea de tiempo
    k.initChat()
    k.initDashboard()
    revealOnScroll()
  })
})()
