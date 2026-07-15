import type { APIRoute } from 'astro'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma, nombreArchivo, numeroProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado, leerCookie } from '@/lib/sesion'
import { json } from '@/lib/utils'

export const prerender = false

// Genera el mismo PDF que `/api/proforma` pero lo devuelve en crudo: ni construye
// el payload ni llama a Make. El número de proforma es determinista (DNI/CIF +
// fecha), así que la previsualización coincide con el documento que se enviará.
export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''

  if (!estaAutenticado(leerCookie(request, COOKIE_SESION), password)) {
    return json({ error: 'Sesión no válida. Vuelve a introducir la contraseña.' }, 401)
  }

  const resultado = esquemaProforma.safeParse(await request.json().catch(() => null))
  if (!resultado.success) {
    return json({ error: 'Datos no válidos', detalles: resultado.error.flatten() }, 400)
  }

  const fecha = new Date()

  let pdf: Uint8Array
  try {
    pdf = await generarPdf(resultado.data, fecha)
  } catch (error) {
    console.error('Fallo al generar el PDF de la vista previa', error)
    return json({ error: 'No se ha podido generar el PDF.' }, 500)
  }

  const archivo = nombreArchivo(numeroProforma(resultado.data.cliente.dniCif, fecha))

  // `Response` exige `BodyInit`, que en los tipos de TS no admite el `Uint8Array<ArrayBufferLike>`
  // genérico que devuelve pdf-lib: su `buffer` podría ser un `SharedArrayBuffer`, que `BodyInit`
  // no acepta (ver https://github.com/microsoft/TypeScript/issues/59417). Reconstruirlo con
  // `new Uint8Array(pdf)` copia los mismos bytes en un `ArrayBuffer` normal, que sí encaja.
  return new Response(new Uint8Array(pdf), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${archivo}"`,
      // La vista previa nunca se cachea: cada cambio del formulario debe regenerarla.
      'Cache-Control': 'no-store',
    },
  })
}
