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

export function passwordCorrecta(recibida: unknown, esperada: string): boolean {
  if (!esperada || typeof recibida !== 'string') return false

  const esperadaBuf = Buffer.from(esperada)
  const recibidaBuf = Buffer.from(recibida)
  if (esperadaBuf.length !== recibidaBuf.length) return false

  return timingSafeEqual(esperadaBuf, recibidaBuf)
}

export function leerCookie(request: Request, nombre: string): string | undefined {
  const cabecera = request.headers.get('cookie') ?? ''
  for (const trozo of cabecera.split(';')) {
    const [clave, ...resto] = trozo.trim().split('=')
    if (clave === nombre) return resto.join('=')
  }
  return undefined
}
