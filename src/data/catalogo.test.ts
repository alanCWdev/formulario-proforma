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

  test('los tres packs combinan sus programas en el orden esperado', () => {
    expect(PACKS.map((p) => p.id)).toEqual(['sprint', 'focus', 'ultimate'])
    const programasPorPack = Object.fromEntries(
      PACKS.map((p) => [p.id, p.programas]),
    )
    expect(programasPorPack.sprint).toEqual(['basic', 'essential', 'pro'])
    expect(programasPorPack.focus).toEqual(['essential', 'pro'])
    expect(programasPorPack.ultimate).toEqual(['pro', 'prime'])
  })

  test('todo pack referencia programas que existen y explica su reparto', () => {
    const ids = new Set(PROGRAMAS.map((p) => p.id))
    const idsPack = PACKS.map((p) => p.id)
    expect(new Set(idsPack).size).toBe(idsPack.length)
    for (const pack of PACKS) {
      expect(pack.programas.length).toBeGreaterThan(0)
      expect(pack.descripcion.length).toBeGreaterThan(0)
      expect(pack.nombre).toContain('incluye')
      for (const id of pack.programas) {
        expect(ids).toContain(id)
      }
    }
  })

  test('tiene las 4 monedas con símbolo', () => {
    expect(MONEDAS.map((m) => m.codigo)).toEqual(['EUR', 'USD', 'GBP', 'AED'])
    for (const moneda of MONEDAS) {
      expect(moneda.simbolo).not.toBe('')
    }
  })

  test('el catálogo público no expone datos bancarios sensibles', () => {
    // Los datos bancarios son sensibles y este módulo viaja al navegador, así
    // que no pueden aparecer aquí. Ver `catalogo-servidor.ts`.
    for (const moneda of MONEDAS) {
      expect('datosBancarios' in moneda).toBe(false)
    }
    expect(JSON.stringify(MONEDAS)).not.toContain('9140')
  })
})
