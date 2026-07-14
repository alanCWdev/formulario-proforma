import type { APIRoute } from 'astro'
import { construirPayload, enviarAMake } from '@/lib/make'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado } from '@/lib/sesion'

export const prerender = false

const json = (cuerpo: unknown, status: number) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

function leerCookie(request: Request, nombre: string): string | undefined {
  const cabecera = request.headers.get('cookie') ?? ''
  for (const trozo of cabecera.split(';')) {
    const [clave, ...resto] = trozo.trim().split('=')
    if (clave === nombre) return resto.join('=')
  }
  return undefined
}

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
