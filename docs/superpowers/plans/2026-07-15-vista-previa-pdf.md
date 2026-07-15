# Vista previa del PDF — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que el usuario pueda ver el PDF de la proforma antes de enviarlo — en un modal en escritorio, en una pestaña nueva en móvil — sin que la previsualización toque Make.

**Architecture:** Un endpoint nuevo `POST /api/proforma/vista-previa` repite la secuencia de `/api/proforma` (cookie → Zod → `generarPdf()`) pero devuelve los bytes del PDF en vez de mandarlos a Make. El formulario gana un botón "Previsualizar" que valida con las mismas reglas que el envío, pide el PDF y lo enseña en un `Dialog` con `<iframe>` (escritorio) o en una pestaña nueva (móvil).

**Tech Stack:** Astro 7 (endpoints con `prerender = false`), React 19 + react-hook-form + Zod, shadcn/ui sobre Radix, `@react-pdf/renderer`, Vitest, pnpm.

## Global Constraints

- Gestor de paquetes: **pnpm**. Los tests se ejecutan con `pnpm test` (`vitest run`).
- Los tests de endpoints viven en `tests/pages/api/`, **nunca** dentro de `src/pages/` (cualquier `.ts` ahí dentro es una ruta para Astro y acabaría desplegada). Ver el comentario en `vitest.config.ts`.
- Todo el código, los comentarios, los mensajes de commit y los textos de interfaz van **en castellano**, como el resto del proyecto.
- El servidor de desarrollo se arranca en segundo plano: `astro dev --background` (ver `CLAUDE.md`).
- El alias `@` apunta a `src/`.
- La previsualización **no** puede llamar a `construirPayload()` ni a `enviarAMake()`.
- El formulario **no** se resetea nunca al previsualizar.

---

### Task 1: Extraer `leerCookie` y `json` a las librerías compartidas

`leerCookie()` y el helper `json()` están hoy dentro de `src/pages/api/proforma.ts`. El endpoint nuevo los necesita, así que se mueven antes de duplicarlos.

**Files:**
- Modify: `src/lib/sesion.ts` (añadir `leerCookie`)
- Modify: `src/lib/utils.ts` (añadir `json`)
- Modify: `src/pages/api/proforma.ts:9-22` (borrar las copias locales e importarlas)
- Test: `src/lib/sesion.test.ts` (añadir casos de `leerCookie`)

**Interfaces:**
- Consumes: nada.
- Produces:
  - `leerCookie(request: Request, nombre: string): string | undefined` desde `@/lib/sesion`
  - `json(cuerpo: unknown, status: number): Response` desde `@/lib/utils`

- [ ] **Step 1: Escribir el test que falla**

En `src/lib/sesion.test.ts`, cambiar la línea 2 (`import { passwordCorrecta } from '@/lib/sesion'`) por:

```ts
import { COOKIE_SESION, leerCookie, passwordCorrecta } from '@/lib/sesion'
```

Y añadir al final del fichero:

```ts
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
```

- [ ] **Step 2: Ejecutar el test y comprobar que falla**

Run: `pnpm test src/lib/sesion.test.ts`
Expected: FAIL — `leerCookie is not a function` / error de importación.

- [ ] **Step 3: Implementar `leerCookie` en `src/lib/sesion.ts`**

Añadir al final del fichero (es literalmente el cuerpo que hoy vive en `api/proforma.ts`):

```ts
export function leerCookie(request: Request, nombre: string): string | undefined {
  const cabecera = request.headers.get('cookie') ?? ''
  for (const trozo of cabecera.split(';')) {
    const [clave, ...resto] = trozo.trim().split('=')
    if (clave === nombre) return resto.join('=')
  }
  return undefined
}
```

- [ ] **Step 4: Añadir `json` a `src/lib/utils.ts`**

```ts
export function json(cuerpo: unknown, status: number): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}
```

- [ ] **Step 5: Limpiar `src/pages/api/proforma.ts`**

Borrar las definiciones locales de `json` (líneas 9-13) y `leerCookie` (líneas 15-22), y dejar los imports así:

```ts
import type { APIRoute } from 'astro'
import { construirPayload, enviarAMake } from '@/lib/make'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado, leerCookie } from '@/lib/sesion'
import { json } from '@/lib/utils'
```

El resto del fichero no cambia: sigue llamando a `leerCookie(request, COOKIE_SESION)` y a `json(...)` igual que antes.

- [ ] **Step 6: Ejecutar toda la batería y comprobar que pasa**

Run: `pnpm test`
Expected: PASS, incluidos los cuatro tests de `tests/pages/api/proforma.test.ts` (no han cambiado de comportamiento).

- [ ] **Step 7: Commit**

```bash
git add src/lib/sesion.ts src/lib/sesion.test.ts src/lib/utils.ts src/pages/api/proforma.ts
git commit -m "refactor: leerCookie y json pasan a las librerías compartidas"
```

---

### Task 2: Endpoint `POST /api/proforma/vista-previa`

**Files:**
- Create: `src/pages/api/proforma/vista-previa.ts`
- Test: `tests/pages/api/vista-previa.test.ts`

**Interfaces:**
- Consumes: `leerCookie` y `estaAutenticado` de `@/lib/sesion`, `json` de `@/lib/utils`, `esquemaProforma`, `numeroProforma` y `nombreArchivo` de `@/lib/proforma`, `generarPdf(datos, fecha)` de `@/lib/pdf/index`.
- Produces: la ruta `POST /api/proforma/vista-previa`, que responde 200 con `Content-Type: application/pdf` o un JSON de error con 401 / 400 / 500.

> Ojo con la ruta: `src/pages/api/proforma.ts` (fichero) y `src/pages/api/proforma/` (carpeta) conviven sin problema en Astro. `/api/proforma` sigue resolviendo al fichero.

- [ ] **Step 1: Escribir el test que falla**

Crear `tests/pages/api/vista-previa.test.ts`:

```ts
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
```

- [ ] **Step 2: Ejecutar el test y comprobar que falla**

Run: `pnpm test tests/pages/api/vista-previa.test.ts`
Expected: FAIL — no se puede resolver `@/pages/api/proforma/vista-previa`.

- [ ] **Step 3: Implementar el endpoint**

Crear `src/pages/api/proforma/vista-previa.ts`:

```ts
import type { APIRoute } from 'astro'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma, nombreArchivo, numeroProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado, leerCookie } from '@/lib/sesion'
import { json } from '@/lib/utils'

export const prerender = false

// Genera el mismo PDF que `/api/proforma` pero lo devuelve en crudo: ni construye
// el payload ni llama a Make. El número de proforma es determinista (DNI/CIF +
// fecha), así que la previsualización coincide con el documento que se enviará.
export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''

  if (!estaAutenticado(leerCookie(request, COOKIE_SESION), password)) {
    return json({ error: 'Sesión no válida. Vuelve a introducir la contraseña.' }, 401)
  }

  const resultado = esquemaProforma.safeParse(await request.json().catch(() => null))
  if (!resultado.success) {
    return json({ error: 'Datos no válidos', detalles: resultado.error.flatten() }, 400)
  }

  const fecha = new Date()

  let pdf: Uint8Array
  try {
    pdf = await generarPdf(resultado.data, fecha)
  } catch (error) {
    console.error('Fallo al generar el PDF de la vista previa', error)
    return json({ error: 'No se ha podido generar el PDF.' }, 500)
  }

  const archivo = nombreArchivo(numeroProforma(resultado.data.cliente.dniCif, fecha))

  return new Response(pdf, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${archivo}"`,
      // La vista previa nunca se cachea: cada cambio del formulario debe regenerarla.
      'Cache-Control': 'no-store',
    },
  })
}
```

- [ ] **Step 4: Ejecutar los tests y comprobar que pasan**

Run: `pnpm test`
Expected: PASS — los cinco tests nuevos y todos los anteriores.

- [ ] **Step 5: Commit**

```bash
git add src/pages/api/proforma/vista-previa.ts tests/pages/api/vista-previa.test.ts
git commit -m "feat: endpoint que devuelve el PDF de la proforma sin enviarlo a Make"
```

---

### Task 3: Botón "Previsualizar" con modal en escritorio y pestaña en móvil

**Files:**
- Create: `src/components/ui/dialog.tsx` (lo genera shadcn)
- Modify: `src/components/formulario-proforma.tsx` (imports, estado, handler y botonera)
- Modify: `package.json` / `pnpm-lock.yaml` (si shadcn añade algo)

**Interfaces:**
- Consumes: la ruta `POST /api/proforma/vista-previa` de la Task 2.
- Produces: nada que consuman tareas posteriores.

- [ ] **Step 1: Añadir el componente `dialog` de shadcn**

Run: `pnpm dlx shadcn@latest add dialog`

Crea `src/components/ui/dialog.tsx`. Si pregunta por sobrescribir algo, di que no a todo lo que no sea `dialog`. Si la CLI falla (sin red, por ejemplo), copia el `dialog.tsx` de shadcn a mano: `radix-ui` ya está en las dependencias, así que no hace falta instalar nada nuevo.

- [ ] **Step 2: Comprobar que el componente compila**

Run: `pnpm astro check`
Expected: sin errores nuevos en `src/components/ui/dialog.tsx`.

- [ ] **Step 3: Añadir estado e imports en `formulario-proforma.tsx`**

En los imports (junto a los que ya hay):

```tsx
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
```

Dentro de `FormularioProforma()`, justo debajo de `const enviando = formulario.formState.isSubmitting`:

```tsx
  // Estado propio: si reutilizáramos `isSubmitting`, previsualizar bloquearía el
  // botón de enviar (y al revés).
  const [previsualizando, setPrevisualizando] = useState(false)
  const [urlPrevia, setUrlPrevia] = useState<string | null>(null)

  function cerrarPrevia() {
    if (urlPrevia) URL.revokeObjectURL(urlPrevia)
    setUrlPrevia(null)
  }
```

- [ ] **Step 4: Escribir el handler `previsualizar`**

Añadir debajo de la función `enviar`:

```tsx
  async function previsualizar() {
    const escritorio = window.matchMedia('(min-width: 768px)').matches
    // En móvil el PDF embebido en un iframe se comporta mal, así que va a una
    // pestaña. Hay que abrirla aquí, de forma síncrona: después de un `await` el
    // bloqueador de popups la mataría.
    const pestaña = escritorio ? null : window.open('', '_blank')

    if (!(await formulario.trigger())) {
      pestaña?.close()
      return
    }

    setPrevisualizando(true)
    try {
      const datos = esquemaProforma.parse(formulario.getValues())
      const respuesta = await fetch('/api/proforma/vista-previa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      })

      if (respuesta.status === 401) {
        pestaña?.close()
        toast.error('Tu sesión ha caducado. Vuelve a entrar con la contraseña.')
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
        return
      }

      if (!respuesta.ok) {
        pestaña?.close()
        const cuerpo = (await respuesta.json().catch(() => null)) as { error?: string } | null
        toast.error(cuerpo?.error ?? 'No se ha podido generar la vista previa. Inténtalo de nuevo.')
        return
      }

      const url = URL.createObjectURL(await respuesta.blob())
      if (pestaña) pestaña.location.href = url
      else setUrlPrevia(url)
    } catch {
      pestaña?.close()
      toast.error('No hemos podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setPrevisualizando(false)
    }
  }
```

`formulario.trigger()` valida con el mismo `esquemaProforma` que el envío y pinta los errores en los campos; el `parse()` posterior sirve para obtener los datos ya transformados (`notas` tiene `.default('')`), igual que recibe `enviar`.

- [ ] **Step 5: Añadir el botón y el modal en el JSX**

Sustituir el bloque del `<Button type="submit">` (hoy en `src/components/formulario-proforma.tsx:397-403`) por una botonera con los dos botones:

```tsx
          <div className="flex flex-col gap-3 sm:flex-row sm:self-start">
            <Button
              type="submit"
              disabled={enviando || previsualizando}
              className="h-12 min-h-12 w-full rounded-lg bg-cw-orange px-6 text-base font-bold text-white hover:bg-cw-orange-600 sm:w-auto sm:px-10"
            >
              {enviando ? 'Generando…' : 'Enviar'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={previsualizar}
              disabled={enviando || previsualizando}
              className="h-12 min-h-12 w-full rounded-lg border-cw-line bg-white px-6 text-base font-bold text-cw-dark hover:bg-cw-line/30 sm:w-auto sm:px-10"
            >
              {previsualizando ? 'Preparando…' : 'Previsualizar'}
            </Button>
          </div>
```

Y justo antes del `<Toaster ... />` del final, el modal:

```tsx
      <Dialog open={urlPrevia !== null} onOpenChange={(abierto) => !abierto && cerrarPrevia()}>
        <DialogContent className="h-[90vh] w-[95vw] max-w-5xl gap-4 sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="font-display text-[22px] text-cw-dark">
              Vista previa de la proforma
            </DialogTitle>
          </DialogHeader>
          {urlPrevia && (
            <iframe
              src={urlPrevia}
              title="Vista previa de la proforma"
              className="h-full w-full rounded-lg border border-cw-line"
            />
          )}
        </DialogContent>
      </Dialog>
```

- [ ] **Step 6: Comprobar tipos y tests**

Run: `pnpm astro check && pnpm test`
Expected: sin errores de tipos; todos los tests siguen en verde.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/dialog.tsx src/components/formulario-proforma.tsx package.json pnpm-lock.yaml
git commit -m "feat: botón para previsualizar el PDF antes de enviarlo"
```

---

### Task 4: Verificación de extremo a extremo en el navegador

Los tests cubren el endpoint, pero nada cubre todavía que el PDF se vea de verdad en el modal. Esto se comprueba a mano.

**Files:** ninguno (solo verificación; si algo falla, se corrige en el fichero que toque).

- [ ] **Step 1: Arrancar el servidor**

Run: `pnpm astro dev --background`
Luego `pnpm astro dev status` para ver el puerto.

- [ ] **Step 2: Comprobar el camino feliz en escritorio**

Con la ventana ancha (≥ 768 px): entra con la contraseña, rellena el formulario entero y pulsa "Previsualizar". Debe abrirse el modal con el PDF dentro del iframe, con el número de proforma correcto en la cabecera del documento.

- [ ] **Step 3: Comprobar que el formulario sobrevive**

Cierra el modal (Esc o la X). Los datos del formulario siguen ahí, sin resetear. Pulsa "Enviar": la proforma se crea con normalidad.

- [ ] **Step 4: Comprobar la validación**

Recarga, deja el formulario a medias y pulsa "Previsualizar". Los campos que faltan se marcan en rojo y no se abre ningún modal ni ninguna pestaña.

- [ ] **Step 5: Comprobar el camino móvil**

Estrecha la ventana por debajo de 768 px (o usa el modo dispositivo de las devtools) y pulsa "Previsualizar" con el formulario relleno. El PDF se abre en una pestaña nueva, no en el modal.

- [ ] **Step 6: Parar el servidor**

Run: `pnpm astro dev stop`

- [ ] **Step 7: Commit si ha hecho falta arreglar algo**

Si los pasos anteriores han obligado a tocar código, commitea el arreglo. Si no, no hay nada que commitear.
