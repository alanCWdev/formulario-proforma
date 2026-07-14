import { expect, test } from 'vitest'
import type { DatosProforma } from '@/lib/proforma'
import { generarPdf } from './index'

const FECHA = new Date('2026-07-14T10:00:00Z')

const base: DatosProforma = {
  consultor: { nombre: 'Guadalupe Fernández', email: 'guada@charlysway.com' },
  cliente: {
    nombre: 'Beatriz Romero Marin',
    dniCif: '02250504T',
    direccion: 'madrid 105/3C',
    codigoPostal: '28902',
    localidad: 'Getafe',
    pais: 'España',
  },
  moneda: 'EUR',
  lineas: [{ productoId: 'pro', cantidad: 3, precioUnitario: 1680 }],
  notas: 'Pago en dos plazos',
}

test('genera un PDF no vacío con una línea', async () => {
  const pdf = await generarPdf(base, FECHA)
  expect(pdf.byteLength).toBeGreaterThan(1000)
  // Cabecera mágica de PDF
  expect(Buffer.from(pdf.subarray(0, 5)).toString()).toBe('%PDF-')
}, 20000)

test('genera un PDF con muchas líneas sin reventar (paginación)', async () => {
  const lineas = ['basic', 'essential', 'pro', 'prime', 'platinum', 'exclusive', 'private', 'plus']
    .map((productoId) => ({ productoId, cantidad: 2, precioUnitario: 1200 }))
  const pdf = await generarPdf({ ...base, lineas }, FECHA)
  expect(pdf.byteLength).toBeGreaterThan(1000)
}, 20000)

test('funciona con cada una de las 4 monedas', async () => {
  for (const moneda of ['EUR', 'USD', 'GBP', 'AED'] as const) {
    const pdf = await generarPdf({ ...base, moneda }, FECHA)
    expect(pdf.byteLength).toBeGreaterThan(1000)
  }
}, 40000)
