export type Programa = { id: string; nombre: string; descripcion: string[] }
// `descripcion` es la explicación propia del pack (cómo se reparten quizzes y
// videollamadas entre los bloques); el PDF la muestra antes de la descripción
// concatenada de sus `programas`. Ver `resolverProducto` en `lib/proforma.ts`.
// `nombre` es el rótulo completo del desplegable (puede mencionar los programas
// que incluye). `nombreCorto` es el que se imprime en la proforma/PDF, sin
// nombres de programas. Si falta, el PDF cae en `nombre`. Ver `resolverProducto`.
export type Pack = {
  id: string
  nombre: string
  nombreCorto?: string
  descripcion: string[]
  programas: string[]
}
export type CodigoMoneda = 'EUR' | 'USD' | 'GBP' | 'AED'
// Solo campos aptos para el cliente. Los datos bancarios (IBAN, SWIFT, titular)
// son información sensible de la empresa y viven en `catalogo-servidor.ts`, que
// nunca entra en el bundle del navegador. Ver la nota al pie de este archivo.
export type Moneda = {
  codigo: CodigoMoneda
  nombre: string
  simbolo: string
}

export const PROGRAMAS: Programa[] = [
  {
    id: 'basic',
    nombre: "Charly's Way Basic",
    descripcion: [
      'Acceso a la plataforma durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Seguimiento de un Tutor personal',
      '• Auditoría y Feedback de grabación de voz',
      '• 2 semanas de seguimiento extra',
    ],
  },
  {
    id: 'essential',
    nombre: "Charly's Way Essential",
    descripcion: [
      'Acceso a la academia online durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Servicio de resolución de dudas y tutoría por Slack',
      '• Análisis de grabación de voz',
      '• Evaluaciones tipo test semanales',
    ],
  },
  {
    id: 'pro',
    nombre: "Charly's Way Pro - Accelerator Program - Curso Intensivo",
    descripcion: [
      'Acceso a la academia online durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Servicio de resolución de dudas y tutoría por Slack',
      '• Análisis de grabación de voz',
      '• Videollamadas grupales quincenales para resolución de dudas',
    ],
  },
  {
    id: 'prime',
    nombre: "Charly's Way Prime - Curso Formación en Inglés",
    descripcion: [
      'Acceso a la plataforma durante 12 meses',
      'Bonus:',
      '• Servicio de resolución de dudas y tutoría por Slack 3 meses',
      '• Análisis de grabación de voz',
      '• Videollamadas conversacionales',
    ],
  },
  {
    id: 'platinum',
    nombre: "Charly's Way Platinum - Curso Formación en Inglés",
    descripcion: [
      'Acceso a la plataforma durante 12 meses',
      'Bonus:',
      '• Servicio de resolución de dudas y tutoría por Slack 3 meses',
      '• Análisis de grabación de voz',
      '• Videollamadas conversacionales',
    ],
  },
  {
    id: 'exclusive',
    nombre: "Charly's Way Exclusive Program",
    descripcion: [
      '• 1 llamada de conversación de 1 h a la semana',
      '• Libro de gramática para hacer lecciones semanales',
      '• 2 libros de lectura con audiolibro',
      '• Actividades de "Writing" (redacción y escritura)',
    ],
  },
  {
    id: 'private',
    nombre: "Charly's Way Private",
    descripcion: [
      '-Sesión de onboarding:',
      '• Metas objetivos',
      '• Deadlines',
      '• Prueba de nivel de conversación.',
      '• Sales con un un Trainning Plan de:',
      '- 13 sesiones de entrenamiento personal semanales de una hora para trabajar situaciones relacionadas con tus objetivos (negocios, ponencias, viajes, retos…).',
      '- 1 video-feedback semanal (total: 13)',
    ],
  },
  {
    id: 'plus',
    nombre: "Charly's Way Plus",
    descripcion: [
      'Acceso a la academia online durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Servicio de resolución de dudas y tutoría por Slack',
      '• Análisis de grabación de voz',
    ],
  },
]

// Los packs son combinaciones de programas con nombre propio. El PDF los
// renderiza como una sola fila cuya descripción es la explicación del pack
// (`descripcion`, el reparto de quizzes y videollamadas por bloques) seguida de
// la descripción concatenada de cada programa componente. Ver `resolverProducto`.
export const PACKS: Pack[] = [
  {
    id: 'sprint',
    nombre: 'Pack Sprint → incluye Basic, Essential y Pro',
    nombreCorto: 'Pack Sprint',
    descripcion: [
      'Los quizzes (evaluaciones tipo test) se concentran en los primeros 6 meses, durante los bloques Basic y Essential.',
      'Las videollamadas grupales llegan en los últimos 3 meses, en el bloque Pro.',
    ],
    programas: ['basic', 'essential', 'pro'],
  },
  {
    id: 'focus',
    nombre: 'Pack Focus → incluye Essential y Pro',
    nombreCorto: 'Pack Focus',
    descripcion: [
      'Bloque 1 (Essential): quizzes (evaluaciones tipo test).',
      'Bloque 2 (Pro): videollamadas grupales.',
    ],
    programas: ['essential', 'pro'],
  },
  {
    id: 'ultimate',
    nombre: 'Pack Ultimate → incluye Pro y Prime',
    nombreCorto: 'Pack Ultimate',
    descripcion: [
      'Bloque 1 (Pro): videollamadas grupales.',
      'Bloque 2 (Prime): videollamadas de conversación.',
    ],
    programas: ['pro', 'prime'],
  },
]

// Ojo: este módulo lo importan componentes de cliente (`formulario-proforma`,
// `lineas-programa`) y por tanto viaja al navegador. NO añadas aquí datos
// sensibles (números de cuenta, SWIFT, direcciones del titular). Esos datos
// están en `catalogo-servidor.ts`, que solo importa el generador de PDF en el
// servidor. Aquí las monedas solo llevan lo que el formulario necesita para el
// desplegable: código, nombre y símbolo.
export const MONEDAS: Moneda[] = [
  { codigo: 'EUR', nombre: 'Euro', simbolo: '€' },
  { codigo: 'USD', nombre: 'Dólar', simbolo: '$' },
  { codigo: 'GBP', nombre: 'Libra', simbolo: '£' },
  { codigo: 'AED', nombre: 'Dirham', simbolo: 'AED' },
]
