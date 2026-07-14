import { expect, test } from 'vitest'
import { COOKIE_SESION, leerCookie, passwordCorrecta } from '@/lib/sesion'

test('contraseña correcta devuelve true', () => {
  expect(passwordCorrecta('secreta', 'secreta')).toBe(true)
})

test('contraseña incorrecta devuelve false', () => {
  expect(passwordCorrecta('otra', 'secreta')).toBe(false)
})

test('longitudes distintas devuelve false', () => {
  expect(passwordCorrecta('sec', 'secreta')).toBe(false)
})

test('APP_PASSWORD vacía devuelve false (fail-closed)', () => {
  expect(passwordCorrecta('secreta', '')).toBe(false)
})

test('valor recibido que no es string devuelve false', () => {
  expect(passwordCorrecta(undefined, 'secreta')).toBe(false)
  expect(passwordCorrecta(123, 'secreta')).toBe(false)
  expect(passwordCorrecta({ password: 'secreta' }, 'secreta')).toBe(false)
  expect(passwordCorrecta(null, 'secreta')).toBe(false)
})

test('leerCookie devuelve el valor de la cookie pedida', () => {
  const request = new Request('http://localhost/', {
    headers: { cookie: `otra=x; ${COOKIE_SESION}=abc123` },
  })
  expect(leerCookie(request, COOKIE_SESION)).toBe('abc123')
})

test('leerCookie devuelve undefined si la cookie no está', () => {
  const request = new Request('http://localhost/', { headers: { cookie: 'otra=x' } })
  expect(leerCookie(request, COOKIE_SESION)).toBeUndefined()
})

test('leerCookie devuelve undefined si no hay cabecera cookie', () => {
  const request = new Request('http://localhost/')
  expect(leerCookie(request, COOKIE_SESION)).toBeUndefined()
})
