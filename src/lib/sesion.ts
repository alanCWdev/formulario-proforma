import { createHash, timingSafeEqual } from 'node:crypto'

export const COOKIE_SESION = 'cw_proforma_sesion'

export function tokenSesion(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export function estaAutenticado(cookieValor: string | undefined, password: string): boolean {
  if (!cookieValor || !password) return false

  const esperado = Buffer.from(tokenSesion(password))
  const recibido = Buffer.from(cookieValor)
  if (esperado.length !== recibido.length) return false

  return timingSafeEqual(esperado, recibido)
}
