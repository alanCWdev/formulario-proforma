import { describe, expect, test } from 'vitest'
import { MONEDAS, PACKS, PROGRAMAS } from './catalogo'

describe('catálogo', () => {
  test('tiene los 8 programas con el nombre comercial completo', () => {
    expect(PROGRAMAS).toHaveLength(8)
    expect(PROGRAMAS.map((p) => p.nombre)).toEqual([
      "Charly's Way Basic",
      "Charly's Way Essential",
      "Charly's Way Pro - Accelerator Program - Curso Intensivo",
      "Charly's Way Prime - Curso Formación en Inglés",
      "Charly's Way Platinum - Curso Formación en Inglés",
      "Charly's Way Exclusive Program",
      "Charly's Way Private",
      "Charly's Way Plus",
    ])
  })

  test('cada programa tiene id único y descripción no vacía', () => {
    const ids = PROGRAMAS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const programa of PROGRAMAS) {
      expect(programa.descripcion.length).toBeGreaterThan(0)
    }
  })

  test('todo pack referencia programas que existen', () => {
    const ids = new Set(PROGRAMAS.map((p) => p.id))
    for (const pack of PACKS) {
      expect(pack.programas.length).toBeGreaterThan(0)
      for (const id of pack.programas) {
        expect(ids).toContain(id)
      }
    }
  })

  test('tiene las 4 monedas con símbolo y datos bancarios', () => {
    expect(MONEDAS.map((m) => m.codigo)).toEqual(['EUR', 'USD', 'GBP', 'AED'])
    for (const moneda of MONEDAS) {
      expect(moneda.simbolo).not.toBe('')
      expect(moneda.datosBancarios.length).toBeGreaterThan(0)
    }
  })

  test('los datos bancarios llevan el número de cuenta correcto', () => {
    const euro = MONEDAS.find((m) => m.codigo === 'EUR')!
    expect(euro.datosBancarios.join('\n')).toContain('BE14 9140 4906 9783')
    const dolar = MONEDAS.find((m) => m.codigo === 'USD')!
    expect(dolar.datosBancarios.join('\n')).toContain('BE67 9140 4907 0187')
  })
})
