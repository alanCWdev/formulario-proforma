import { beforeEach, expect, test, vi } from 'vitest'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'
import { POST } from '@/pages/api/login'

beforeEach(() => vi.stubEnv('APP_PASSWORD', 'secreta'))

const peticion = (password: string) =>
  POST({
    request: new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }),
  } as never)

test('con la contraseña correcta devuelve 200 y pone la cookie', async () => {
  const respuesta = await peticion('secreta')

  expect(respuesta.status).toBe(200)
  const cookie = respuesta.headers.get('set-cookie') ?? ''
  expect(cookie).toContain(`${COOKIE_SESION}=${tokenSesion('secreta')}`)
  expect(cookie).toContain('HttpOnly')
})

test('con la contraseña incorrecta devuelve 401 y no pone cookie', async () => {
  const respuesta = await peticion('otra')

  expect(respuesta.status).toBe(401)
  expect(respuesta.headers.get('set-cookie')).toBeNull()
})
