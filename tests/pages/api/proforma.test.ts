import { beforeEach, expect, test, vi } from 'vitest'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'

vi.mock('@/lib/pdf/index', () => ({
  generarPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])),
}))
vi.mock('@/lib/make', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/make')>()),
  enviarAMake: vi.fn(async () => {}),
}))

const { POST } = await import('@/pages/api/proforma')
const { enviarAMake } = await import('@/lib/make')

const PASSWORD = 'secreta'

const cuerpoValido = {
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
  notas: '',
}

function peticion(cuerpo: unknown, { autenticado = true } = {}) {
  const cabeceras: Record<string, string> = { 'Content-Type': 'application/json' }
  if (autenticado) {
    cabeceras.Cookie = `${COOKIE_SESION}=${tokenSesion(PASSWORD)}`
  }
  const request = new Request('http://localhost/api/proforma', {
    method: 'POST',
    headers: cabeceras,
    body: JSON.stringify(cuerpo),
  })
  return POST({ request } as never)
}

beforeEach(() => {
  vi.stubEnv('APP_PASSWORD', PASSWORD)
  vi.stubEnv('MAKE_WEBHOOK_URL', 'https://hook.make.com/test')
  vi.mocked(enviarAMake).mockClear()
})

test('devuelve 401 si no hay sesión', async () => {
  const respuesta = await peticion(cuerpoValido, { autenticado: false })
  expect(respuesta.status).toBe(401)
})

test('devuelve 400 si el payload no es válido', async () => {
  const respuesta = await peticion({ ...cuerpoValido, lineas: [] })
  expect(respuesta.status).toBe(400)
})

test('genera el PDF, lo manda a Make y devuelve 200', async () => {
  const respuesta = await peticion(cuerpoValido)

  expect(respuesta.status).toBe(200)
  expect(await respuesta.json()).toEqual({ ok: true, numeroProforma: '02250504T-20260714' })
  expect(enviarAMake).toHaveBeenCalledOnce()
})

test('devuelve 502 si Make falla', async () => {
  vi.mocked(enviarAMake).mockRejectedValueOnce(new Error('Make devolvió 500'))
  const respuesta = await peticion(cuerpoValido)
  expect(respuesta.status).toBe(502)
})
