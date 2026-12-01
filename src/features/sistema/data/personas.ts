/** Pacientes simulados para probar el sistema sin un WhatsApp conectado */
export interface Persona {
  nombre: string
  primerMensaje: string
  descripcion: string
}

export const PERSONAS: Persona[] = [
  {
    nombre: 'Laura Gómez',
    primerMensaje: 'Hola buenas, cuánto cuestan los implantes? me falta una muela hace rato y ya me da pena sonreír',
    descripcion: '42 años, empleada. Está comparando precios con 2 clínicas más, le da miedo el dolor y tiene presupuesto medio. Si le dan confianza y facilidades de pago, agenda.',
  },
  {
    nombre: 'Andrés Ruiz',
    primerMensaje: 'Buenas noches, me interesan los alineadores invisibles. Me caso en 6 meses, alcanzo?',
    descripcion: '31 años, ingeniero, buen presupuesto. Tiene una fecha límite (su matrimonio) y quiere rapidez. Decide rápido si le muestran un plan claro.',
  },
  {
    nombre: 'Camila Torres',
    primerMensaje: 'hola!! me duele muchísimo una muela desde ayer y tengo la cara hinchada, me pueden atender hoy? 😭',
    descripcion: '25 años, estudiante. Tiene una urgencia real y mucho dolor. Prioriza que la atiendan pronto por encima del precio.',
  },
  {
    nombre: 'Jorge Patiño',
    primerMensaje: 'Buen día. Manejan financiación? Me interesa el diseño de sonrisa pero está muy caro en todos lados',
    descripcion: '38 años, independiente. Muy sensible al precio, pide descuentos y quiere pagar a cuotas. Desconfía de las promociones.',
  },
  {
    nombre: 'Valentina Ríos',
    primerMensaje: 'Hola! Vi su publicidad en Instagram del blanqueamiento, todavía está la promo?',
    descripcion: '27 años, llegó por un anuncio. Es impulsiva: si le responden rápido y con un horario cercano, agenda; si no, se le olvida.',
  },
  {
    nombre: 'Mario Castillo',
    primerMensaje: 'Hola, tengo cita el jueves para valoración pero creo que no voy a poder ir, se me complicó el trabajo',
    descripcion: '45 años, ya estaba agendado pero está a punto de no asistir. Acepta reprogramar si le ofrecen un horario fácil temprano o el sábado.',
  },
  {
    nombre: 'Daniela Herrera',
    primerMensaje: 'Buenas tardes, atienden niños? Mi hija de 12 años necesita ortodoncia según el colegio',
    descripcion: 'Mamá de 40 años. Decide junto con su esposo, quiere saber la experiencia de la clínica con niños y el costo total del tratamiento.',
  },
  {
    nombre: 'Sergio Vega',
    primerMensaje: 'cuanto vale una limpieza',
    descripcion: '50 años, mensaje seco. Solo pregunta por una limpieza, pero tiene dientes desgastados y podría necesitar rehabilitación si lo valoran.',
  },
]
