import { afterEach, expect, test, vi } from 'vitest'
import type { DatosProforma } from './proforma'
import { construirPayload, enviarAMake } from './make'

const FECHA = new Date('2026-07-14T10:00:00Z')

const datos: DatosProforma = {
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
  lineas: [
    { productoId: 'pro', cantidad: 3, precioUnitario: 1680 },
    { productoId: 'essential', cantidad: 2, precioUnitario: 900 },
  ],
  notas: 'Pago en dos plazos',
}

afterEach(() => vi.restoreAllMocks())

test('el payload lleva número, total, líneas resueltas y el PDF en base64', () => {
  const payload = construirPayload(datos, new Uint8Array([37, 80, 68, 70]), FECHA)

  expect(payload.numeroProforma).toBe('02250504T-20260714')
  expect(payload.fecha).toBe('2026-07-14')
  expect(payload.nombreArchivo).toBe('proforma-02250504T-20260714.pdf')
  expect(payload.moneda).toBe('EUR')
  expect(payload.total).toBe(6840)
  expect(payload.pdfBase64).toBe(Buffer.from([37, 80, 68, 70]).toString('base64'))
  expect(payload.lineas[0]).toEqual({
    producto: "Charly's Way Pro - Accelerator Program - Curso Intensivo",
    cantidad: 3,
    precioUnitario: 1680,
    subtotal: 5040,
  })
})

test('enviarAMake hace POST del payload como JSON', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'))
  const payload = construirPayload(datos, new Uint8Array([1]), FECHA)

  await enviarAMake(payload, 'https://hook.make.com/test')

  expect(fetchMock).toHaveBeenCalledWith('https://hook.make.com/test', expect.objectContaining({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }))
})

test('enviarAMake lanza error si Make responde mal', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('boom', { status: 500 }))
  const payload = construirPayload(datos, new Uint8Array([1]), FECHA)

  await expect(enviarAMake(payload, 'https://hook.make.com/test')).rejects.toThrow(/Make/)
})
