import { defineMiddleware } from 'astro:middleware'
import { COOKIE_SESION, estaAutenticado } from '@/lib/sesion'

const PUBLICAS = ['/login', '/api/login']

export const onRequest = defineMiddleware((contexto, siguiente) => {
  const ruta = contexto.url.pathname
  if (PUBLICAS.includes(ruta)) return siguiente()

  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  if (estaAutenticado(contexto.cookies.get(COOKIE_SESION)?.value, password)) {
    return siguiente()
  }

  // El endpoint de la proforma responde su propio 401; solo redirigimos páginas.
  if (ruta.startsWith('/api/')) return siguiente()

  return contexto.redirect('/login')
})
