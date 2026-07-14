import { Font } from '@react-pdf/renderer'
import { expect, test } from 'vitest'
import { registrarFuentes } from './fuentes'

test('registra Lato y Antonio y es idempotente', () => {
  registrarFuentes()
  registrarFuentes()

  const registradas = Font.getRegisteredFontFamilies()
  expect(registradas).toContain('Lato')
  expect(registradas).toContain('Antonio')
})
