import { expect, test } from 'vitest'
import { passwordCorrecta } from '@/lib/sesion'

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
