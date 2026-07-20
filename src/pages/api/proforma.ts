import type { APIRoute } from 'astro'
import { construirPayload, enviarAMake, payloadTieneArchivo } from '@/lib/make'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado, leerCookie } from '@/lib/sesion'
import { json } from '@/lib/utils'

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  const webhookUrl = import.meta.env.MAKE_WEBHOOK_URL ?? process.env.MAKE_WEBHOOK_URL ?? ''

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
    console.error('Fallo al generar el PDF', error)
    return json({ error: 'No se ha podido generar el PDF.' }, 500)
  }

  const payload = construirPayload(resultado.data, pdf, fecha)

  // Nunca enviamos a Make un payload sin archivo: rompería el escenario.
  if (!payloadTieneArchivo(payload)) {
    console.error('Payload sin archivo: no se envía a Make', {
      nombreArchivo: payload.nombreArchivo,
      tienePdf: payload.pdfBase64.length > 0,
    })
    return json({ error: 'No se ha podido preparar la proforma. Revisa los datos e inténtalo de nuevo.' }, 422)
  }

  try {
    await enviarAMake(payload, webhookUrl)
  } catch (error) {
    console.error('Fallo al enviar a Make', error)
    return json(
      { error: 'La proforma se ha generado pero no se ha podido guardar. Inténtalo de nuevo.' },
      502,
    )
  }

  return json({ ok: true, numeroProforma: payload.numeroProforma }, 200)
}
