import { beforeEach, expect, test, vi } from 'vitest'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'

vi.mock('@/lib/pdf/index', () => ({
  generarPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])), // "%PDF"
}))
vi.mock('@/lib/make', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/make')>()),
  enviarAMake: vi.fn(async () => {}),
}))

const { POST } = await import('@/pages/api/proforma/vista-previa')
const { enviarAMake } = await import('@/lib/make')
const { generarPdf } = await import('@/lib/pdf/index')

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
  const request = new Request('http://localhost/api/proforma/vista-previa', {
    method: 'POST',
    headers: cabeceras,
    body: JSON.stringify(cuerpo),
  })
  return POST({ request } as never)
}

beforeEach(() => {
  vi.stubEnv('APP_PASSWORD', PASSWORD)
  vi.mocked(enviarAMake).mockClear()
  vi.mocked(generarPdf).mockClear()
})

test('devuelve 401 si no hay sesión', async () => {
  const respuesta = await peticion(cuerpoValido, { autenticado: false })
  expect(respuesta.status).toBe(401)
  expect(generarPdf).not.toHaveBeenCalled()
})

test('devuelve 400 si el payload no es válido', async () => {
  const respuesta = await peticion({ ...cuerpoValido, lineas: [] })
  expect(respuesta.status).toBe(400)
})

test('devuelve el PDF en crudo con 200', async () => {
  const respuesta = await peticion(cuerpoValido)

  expect(respuesta.status).toBe(200)
  expect(respuesta.headers.get('Content-Type')).toBe('application/pdf')
  expect(respuesta.headers.get('Content-Disposition')).toContain(
    'inline; filename="proforma-02250504T-',
  )

  const bytes = new Uint8Array(await respuesta.arrayBuffer())
  expect(new TextDecoder().decode(bytes.slice(0, 4))).toBe('%PDF')
})

test('nunca manda nada a Make', async () => {
  await peticion(cuerpoValido)
  expect(enviarAMake).not.toHaveBeenCalled()
})

test('devuelve 500 si falla la generación del PDF', async () => {
  vi.mocked(generarPdf).mockRejectedValueOnce(new Error('boom'))
  const respuesta = await peticion(cuerpoValido)
  expect(respuesta.status).toBe(500)
})
