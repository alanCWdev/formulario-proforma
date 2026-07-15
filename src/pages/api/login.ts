import type { APIRoute } from 'astro'
import { COOKIE_SESION, passwordCorrecta, tokenSesion } from '@/lib/sesion'

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  const cuerpo = await request.json().catch(() => ({}) as Record<string, unknown>)

  if (!passwordCorrecta(cuerpo.password, password)) {
    return new Response(JSON.stringify({ error: 'Contraseña incorrecta' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const treintaDias = 60 * 60 * 24 * 30
  const seguro = import.meta.env.PROD ? ' Secure;' : ''

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `${COOKIE_SESION}=${tokenSesion(password)}; Path=/; HttpOnly; SameSite=Lax;${seguro} Max-Age=${treintaDias}`,
    },
  })
}
