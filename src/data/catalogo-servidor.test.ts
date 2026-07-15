import { describe, expect, test } from 'vitest'
import { MONEDAS } from './catalogo'
import { DATOS_BANCARIOS } from './catalogo-servidor'

describe('catálogo servidor (datos bancarios)', () => {
  test('hay datos bancarios para cada moneda del catálogo', () => {
    for (const moneda of MONEDAS) {
      expect(DATOS_BANCARIOS[moneda.codigo].length).toBeGreaterThan(0)
    }
  })

  test('los datos bancarios llevan el número de cuenta correcto', () => {
    expect(DATOS_BANCARIOS.EUR.join('\n')).toContain('BE14 9140 4906 9783')
    expect(DATOS_BANCARIOS.USD.join('\n')).toContain('BE67 9140 4907 0187')
    expect(DATOS_BANCARIOS.GBP.join('\n')).toContain('BE43 9140 5354 2901')
    expect(DATOS_BANCARIOS.AED.join('\n')).toContain('BE89 9140 4906 9985')
  })
})
