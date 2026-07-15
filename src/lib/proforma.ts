import { z } from 'zod'
import { MONEDAS, PACKS, PROGRAMAS } from '@/data/catalogo'

const idsProducto = [
  ...PROGRAMAS.map((p) => p.id),
  ...PACKS.map((p) => p.id),
] as const

// Los inputs numéricos se registran con `valueAsNumber`, así que un campo
// vacío llega como NaN. El `error` del esquema es el mensaje de respaldo para
// ese caso (y para cualquier otro tipo que no sea número); los checks de abajo
// llevan el suyo propio y tienen prioridad.
const esquemaLinea = z.object({
  productoId: z.string().refine((id) => idsProducto.includes(id), {
    message: 'Selecciona un programa del catálogo',
  }),
  cantidad: z
    .number({ error: 'Escribe la cantidad' })
    .int('La cantidad debe ser un número entero')
    .min(1, 'La cantidad mínima es 1'),
  precioUnitario: z
    .number({ error: 'Escribe el precio sin puntos ni comas (p. ej. 1680, no 1.680)' })
    .min(0, 'El precio no puede ser negativo'),
})

export const esquemaProforma = z
  .object({
    consultor: z.object({
      nombre: z.string().min(1, 'Escribe tu nombre completo'),
      email: z.email('Escribe un email válido'),
    }),
    cliente: z.object({
      nombre: z.string().min(1, 'Escribe el nombre del alumno o la empresa'),
      dniCif: z.string().min(1, 'Escribe el DNI o CIF'),
      direccion: z.string().min(1, 'Escribe la dirección'),
      codigoPostal: z.string().min(1, 'Escribe el código postal'),
      localidad: z.string().min(1, 'Escribe la localidad'),
      pais: z.string().min(1, 'Escribe el país'),
    }),
    moneda: z.enum(MONEDAS.map((m) => m.codigo) as [string, ...string[]], {
      error: 'Elige la moneda de pago de la lista',
    }),
    lineas: z.array(esquemaLinea).min(1, 'Añade al menos un programa'),
    notas: z.string().default(''),
  })
  .refine(
    (datos) => {
      const ids = datos.lineas.map((l) => l.productoId)
      return new Set(ids).size === ids.length
    },
    {
      message: 'Ese programa ya está en la proforma. Sube la cantidad de la línea existente.',
      path: ['lineas'],
    },
  )

export type DatosProforma = z.infer<typeof esquemaProforma>
export type LineaProforma = DatosProforma['lineas'][number]

export function resolverProducto(id: string): { nombre: string; descripcion: string[] } {
  const programa = PROGRAMAS.find((p) => p.id === id)
  if (programa) {
    return { nombre: programa.nombre, descripcion: programa.descripcion }
  }

  const pack = PACKS.find((p) => p.id === id)
  if (pack) {
    // Un pack renderiza una sola fila: primero su explicación propia (cómo se
    // reparten quizzes y videollamadas por bloques) y después la descripción de
    // cada programa componente, concatenada y separada por una línea en blanco.
    // En la proforma NO se muestran los nombres de los programas: solo se suman
    // sus descripciones. El nombre del pack usa `nombreCorto` (sin listar los
    // programas), no el rótulo completo del desplegable.
    const componentes = pack.programas.flatMap((programaId, indice) => {
      const componente = PROGRAMAS.find((p) => p.id === programaId)
      if (!componente) throw new Error(`El pack "${pack.id}" referencia un programa que no existe: "${programaId}"`)
      const separador = indice === 0 ? [] : ['']
      return [...separador, ...componente.descripcion]
    })
    const intro = pack.descripcion.length > 0 ? [...pack.descripcion, ''] : []
    return { nombre: pack.nombreCorto ?? pack.nombre, descripcion: [...intro, ...componentes] }
  }

  throw new Error(`El producto "${id}" no existe en el catálogo`)
}

const redondear = (valor: number) => Math.round(valor * 100) / 100

export function calcularSubtotal(linea: { cantidad: number; precioUnitario: number }): number {
  return redondear(linea.cantidad * linea.precioUnitario)
}

export function calcularTotal(lineas: { cantidad: number; precioUnitario: number }[]): number {
  return redondear(lineas.reduce((suma, linea) => suma + calcularSubtotal(linea), 0))
}

export function numeroProforma(dniCif: string, fecha: Date): string {
  const identificador = dniCif.trim().toUpperCase().replace(/\s+/g, '')
  const año = fecha.getUTCFullYear()
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getUTCDate()).padStart(2, '0')
  return `${identificador}-${año}${mes}${dia}`
}

export function nombreArchivo(numero: string): string {
  return `proforma-${numero}.pdf`
}
