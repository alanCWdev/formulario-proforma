# Formulario de proformas — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web app donde un consultor genera una proforma con varios programas y cantidades, y el PDF resultante se guarda en Drive vía Make.

**Architecture:** Astro en modo servidor (adapter de Vercel). El formulario es una isla React con shadcn/ui. Un endpoint valida con Zod, genera el PDF con `@react-pdf/renderer` y hace POST a un webhook de Make con el PDF en base64. El catálogo de programas/packs/monedas vive en un único módulo de datos puro.

**Tech Stack:** Astro 5, React 19, Tailwind 4, shadcn/ui, React Hook Form, Zod, `@react-pdf/renderer`, Vitest, pnpm.

**Spec:** `docs/superpowers/specs/2026-07-14-formulario-proforma-design.md`

## Global Constraints

- Gestor de paquetes: **pnpm** (ya hay `pnpm-workspace.yaml` en la raíz).
- Dev server: `pnpm astro dev --background`; gestionar con `astro dev stop|status|logs` (regla de CLAUDE.md).
- Todo el texto de la interfaz, en **español**.
- Colores, tipografías y tamaños salen **solo** del design system (`design-system (base).md`). No inventar hex nuevos. Marca: naranja CTA `#F47149`, azul `#0B89B0`, texto `#243156`, borde `#E5DED1`, crema `#F7F4EE`.
- Tipografías: **Antonio** (títulos) y **Lato** (cuerpo).
- Inputs ≥56px de alto, tap targets ≥48px, texto principal ≥16px, foco visible naranja.
- TRN de la empresa, literal: `104266404300003`.
- Secretos (`MAKE_WEBHOOK_URL`, `APP_PASSWORD`) solo en servidor. Nunca con prefijo `PUBLIC_`.
- Un commit por tarea, como mínimo.

## Dependencia externa (bloquea la Task 6)

El PDF lleva el logo de Charly's Way en la cabecera. **El fichero no está en el repo.** Antes de la Task 6 hay que colocar el logo en `src/lib/pdf/assets/logo.png` (PNG con fondo transparente, ancho ≥ 400px). Si al llegar a esa tarea no está, parar y pedirlo — no inventar un logo ni un placeholder.

## Estructura de ficheros

| Fichero | Responsabilidad |
|---|---|
| `src/data/catalogo.ts` | Datos puros: programas, packs, monedas con sus datos bancarios. Sin lógica. |
| `src/lib/proforma.ts` | Dominio: esquema Zod, cálculo de subtotales/total, número de proforma, resolución de la descripción de un producto. |
| `src/lib/pdf/documento.tsx` | Componente `@react-pdf/renderer` de las 2 páginas. |
| `src/lib/pdf/index.ts` | `generarPdf(proforma) => Promise<Uint8Array>`. |
| `src/lib/pdf/fuentes.ts` | Registro de Antonio y Lato en react-pdf. |
| `src/lib/make.ts` | `enviarAMake(payload) => Promise<void>`. Único punto que conoce el webhook. |
| `src/middleware.ts` | Puerta de contraseña: protege `/` y `/api/proforma`. |
| `src/pages/api/proforma.ts` | Endpoint: valida → genera PDF → envía a Make. |
| `src/pages/api/login.ts` | Endpoint: comprueba contraseña, pone la cookie de sesión. |
| `src/pages/login.astro` | Pantalla de contraseña. |
| `src/pages/index.astro` | Página que monta la isla del formulario. |
| `src/components/formulario-proforma.tsx` | Isla React: el formulario completo. |
| `src/components/lineas-programa.tsx` | Sub-componente: la lista dinámica de líneas + total. |
| `src/components/ui/*` | Componentes de shadcn (generados por su CLI). |
| `src/styles/global.css` | Tokens del design system + Tailwind. |

---

### Task 1: Scaffold del proyecto

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/styles/global.css`, `src/pages/index.astro`, `src/env.d.ts`, `.env.example`, `.gitignore`
- Test: `src/lib/smoke.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: proyecto Astro que arranca; `pnpm test` ejecuta Vitest; tokens CSS del design system disponibles como utilidades Tailwind (`bg-cw-orange`, `text-cw-dark`, …).

- [ ] **Step 1: Crear el proyecto Astro**

```bash
cd "/home/p4ra1lax/Documentos/programación/cw/formulario-proforma"
pnpm create astro@latest . -- --template minimal --no-install --no-git --typescript strict --skip-houston
```

Si pregunta por sobrescribir ficheros existentes, responder que sí: no hay código propio todavía, solo docs y markdown, que Astro no toca.

- [ ] **Step 2: Instalar dependencias**

```bash
pnpm add react react-dom @astrojs/react @astrojs/vercel @react-pdf/renderer react-hook-form @hookform/resolvers zod sonner class-variance-authority clsx tailwind-merge lucide-react
pnpm add -D tailwindcss @tailwindcss/vite @types/react @types/react-dom vitest
```

- [ ] **Step 3: Configurar Astro**

`astro.config.mjs`:

```js
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
})
```

- [ ] **Step 4: Tokens del design system**

`src/styles/global.css` (los valores salen de `design-system (base).md`, sección 1):

```css
@import "tailwindcss";

@theme {
  --color-cw-blue: #0B89B0;
  --color-cw-blue-700: #086A8A;
  --color-cw-blue-100: #C6E5EE;
  --color-cw-blue-50: #E6F4F9;
  --color-cw-orange: #F47149;
  --color-cw-orange-600: #E25D33;
  --color-cw-orange-50: #FEEDE6;
  --color-cw-dark: #243156;
  --color-cw-dark-2: #3A4570;
  --color-cw-bg: #FFFFFF;
  --color-cw-bg-soft: #F7F4EE;
  --color-cw-bg-cream: #FBF7F0;
  --color-cw-line: #E5DED1;
  --color-cw-line-2: #EFEAE0;
  --color-cw-muted: #595959;
  --color-cw-success: #2D8A5F;
  --color-cw-error: #C53A1F;
  --font-display: Antonio, "Bebas Neue", system-ui, sans-serif;
  --font-sans: Lato, "Helvetica Neue", system-ui, sans-serif;
}

body {
  font-family: var(--font-sans);
  font-size: 18px;
  line-height: 1.5;
  color: var(--color-cw-dark);
  background: var(--color-cw-bg-cream);
}

h1, h2, h3, h4 {
  font-family: var(--font-display);
  font-weight: 600;
  line-height: 1.1;
}

*:focus-visible {
  outline: 3px solid var(--color-cw-orange);
  outline-offset: 2px;
  border-radius: 4px;
}
```

- [ ] **Step 5: Configurar Vitest y el script de test**

`vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
})
```

En `package.json`, añadir a `scripts`: `"test": "vitest run"`.

- [ ] **Step 6: Escribir el smoke test**

`src/lib/smoke.test.ts`:

```ts
import { expect, test } from 'vitest'

test('el runner de tests funciona', () => {
  expect(1 + 1).toBe(2)
})
```

- [ ] **Step 7: Ejecutar los tests**

Run: `pnpm test`
Expected: PASS, 1 test.

- [ ] **Step 8: Comprobar que el dev server arranca**

Run: `pnpm astro dev --background` y luego `pnpm astro dev status`
Expected: el servidor está corriendo. Pararlo con `pnpm astro dev stop`.

- [ ] **Step 9: `.env.example`**

```
# URL del webhook del escenario de Make
MAKE_WEBHOOK_URL=https://hook.eu2.make.com/xxxxxxxxxxxx
# Contraseña compartida para acceder al formulario
APP_PASSWORD=cambiame
```

Comprobar que `.gitignore` incluye `.env` y `.env.production`. Si no, añadirlos.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "chore: scaffold de Astro con React, Tailwind y Vitest"
```

---

### Task 2: shadcn/ui

**Files:**
- Create: `components.json`, `src/lib/utils.ts`, `src/components/ui/*`
- Modify: `tsconfig.json` (alias `@/*`)

**Interfaces:**
- Consumes: `src/styles/global.css` de la Task 1.
- Produces: componentes importables desde `@/components/ui/{button,input,label,select,textarea,card,form,sonner}`.

- [ ] **Step 1: Alias de imports**

En `tsconfig.json`, dentro de `compilerOptions`:

```json
"baseUrl": ".",
"paths": { "@/*": ["src/*"] }
```

- [ ] **Step 2: Inicializar shadcn**

```bash
pnpm dlx shadcn@latest init
```

Responder: estilo `new-york`, color base `neutral`, fichero CSS `src/styles/global.css`.

- [ ] **Step 3: Añadir los componentes que usa el formulario**

```bash
pnpm dlx shadcn@latest add button input label select textarea card form sonner
```

- [ ] **Step 4: Verificar que compila**

Run: `pnpm astro check`
Expected: 0 errores. Si shadcn ha sobrescrito los tokens `--color-cw-*` de `global.css`, restaurarlos: el bloque `@theme` de la Task 1 debe seguir intacto, conviviendo con las variables que añade shadcn.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: añade shadcn/ui"
```

---

### Task 3: Catálogo de datos

**Files:**
- Create: `src/data/catalogo.ts`
- Test: `src/data/catalogo.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `type Programa = { id: string; nombre: string; descripcion: string[] }`
  - `type Pack = { id: string; nombre: string; programas: string[] }`
  - `type CodigoMoneda = 'EUR' | 'USD' | 'GBP' | 'AED'`
  - `type Moneda = { codigo: CodigoMoneda; nombre: string; simbolo: string; datosBancarios: string[] }`
  - `export const PROGRAMAS: Programa[]`, `export const PACKS: Pack[]`, `export const MONEDAS: Moneda[]`

Fuentes de la verdad para el contenido: ` formulario-base/Info-programas.md` (descripciones) e ` formulario-base/info-pagos.md` (datos bancarios). Copiar los textos **literalmente**, sin reescribirlos.

- [ ] **Step 1: Escribir el test que falla**

`src/data/catalogo.test.ts`:

```ts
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
```

- [ ] **Step 2: Ejecutar el test y ver que falla**

Run: `pnpm test src/data/catalogo.test.ts`
Expected: FAIL, "Failed to resolve import ./catalogo".

- [ ] **Step 3: Escribir el catálogo**

`src/data/catalogo.ts`. Estructura (los `descripcion` van completos, copiados de `Info-programas.md`; aquí se muestran dos programas y una moneda como muestra del formato exacto — rellenar los 8 programas y las 4 monedas siguiendo el mismo patrón):

```ts
export type Programa = { id: string; nombre: string; descripcion: string[] }
export type Pack = { id: string; nombre: string; programas: string[] }
export type CodigoMoneda = 'EUR' | 'USD' | 'GBP' | 'AED'
export type Moneda = {
  codigo: CodigoMoneda
  nombre: string
  simbolo: string
  datosBancarios: string[]
}

export const PROGRAMAS: Programa[] = [
  {
    id: 'basic',
    nombre: "Charly's Way Basic",
    descripcion: [
      'Acceso a la plataforma durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Seguimiento de un Tutor personal',
      '• Auditoría y Feedback de grabación de voz',
      '• 2 semanas de seguimiento extra',
    ],
  },
  {
    id: 'essential',
    nombre: "Charly's Way Essential",
    descripcion: [
      'Acceso a la academia online durante 12 meses',
      'Incluye los siguientes bonus durante 3 meses:',
      '• Servicio de resolución de dudas y tutoría por Slack',
      '• Análisis de grabación de voz',
      '• Evaluaciones tipo test semanales',
    ],
  },
  // pro, prime, platinum, exclusive, private, plus — mismo formato,
  // textos literales de ` formulario-base/Info-programas.md`
]

// Vacío a propósito: los packs son combinaciones de programas con nombre
// propio, y los datos aún no están definidos. Al añadirlos, cada uno es
// { id, nombre, programas: [ids de PROGRAMAS] } y el PDF los renderiza
// como una sola fila cuya descripción concatena la de sus componentes.
export const PACKS: Pack[] = []

export const MONEDAS: Moneda[] = [
  {
    codigo: 'EUR',
    nombre: 'Euro',
    simbolo: '€',
    datosBancarios: [
      'DIVISA',
      'EURO (EUR)',
      '',
      'Nombre del beneficiario:',
      'Institute of Language Skills FZ-LLC',
      '',
      'Número de cuenta:',
      'BE14 9140 4906 9783',
      '',
      'Código SWIFT o BIC:',
      'FXBBBEBBXXX',
      '',
      'Nombre del banco:',
      'IBANFIRST',
      '',
      'Dirección de banco:',
      'AVENUE LOUISE 350, 1050 BRUSSELS, BÉLGICA',
      '',
      'CONCEPTO: (nombre completo del alumno)',
      '',
      'Enviar justificante de pago a: CONTABILIDAD@CHARLYSWAY.COM',
      '',
      'DIRECCIÓN DEL TITULAR DE LAS CUENTAS (EN CASO DE SER NECESARIA):',
      'Titular de cuenta: Institute of Language Skills FZ-LLC',
      'COMPASS BUILDING, AL SHOHADA ROAD, AL HAMRA INDUSTRIAL ZONE-FZ, SFFO0754 RAS AL KHAIMAH, EMIRATOS ÁRABES UNIDOS',
    ],
  },
  // USD ($), GBP (£), AED (AED) — mismo formato, textos literales de
  // ` formulario-base/info-pagos.md`. USD, GBP y AED incluyen además el
  // bloque de BANCO CORRESPONSAL.
]
```

Los símbolos son: EUR `€`, USD `$`, GBP `£`, AED `AED`.

- [ ] **Step 4: Ejecutar los tests**

Run: `pnpm test src/data/catalogo.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add src/data
git commit -m "feat: catálogo de programas, packs y monedas"
```

---

### Task 4: Dominio de la proforma

**Files:**
- Create: `src/lib/proforma.ts`
- Test: `src/lib/proforma.test.ts`

**Interfaces:**
- Consumes: `PROGRAMAS`, `PACKS`, `MONEDAS` de `@/data/catalogo`.
- Produces:
  - `esquemaProforma: z.ZodType` y `type DatosProforma = z.infer<typeof esquemaProforma>`
  - `resolverProducto(id: string): { nombre: string; descripcion: string[] }` — lanza `Error` si el id no existe.
  - `calcularSubtotal(linea): number`
  - `calcularTotal(lineas): number`
  - `numeroProforma(dniCif: string, fecha: Date): string`
  - `nombreArchivo(numero: string): string`

Forma de `DatosProforma`:

```ts
{
  consultor: { nombre: string; email: string }
  cliente: { nombre: string; dniCif: string; direccion: string;
             codigoPostal: string; localidad: string; pais: string }
  moneda: CodigoMoneda
  lineas: { productoId: string; cantidad: number; precioUnitario: number }[]
  notas: string
}
```

- [ ] **Step 1: Escribir los tests que fallan**

`src/lib/proforma.test.ts`:

```ts
import { describe, expect, test } from 'vitest'
import {
  calcularSubtotal,
  calcularTotal,
  esquemaProforma,
  nombreArchivo,
  numeroProforma,
  resolverProducto,
} from './proforma'

const proformaValida = {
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

describe('cálculo', () => {
  test('el subtotal multiplica cantidad por precio', () => {
    expect(calcularSubtotal({ cantidad: 3, precioUnitario: 1680 })).toBe(5040)
  })

  test('el subtotal redondea a 2 decimales', () => {
    expect(calcularSubtotal({ cantidad: 3, precioUnitario: 10.005 })).toBe(30.02)
  })

  test('el total suma todas las líneas', () => {
    const lineas = [
      { productoId: 'pro', cantidad: 3, precioUnitario: 1680 },
      { productoId: 'essential', cantidad: 2, precioUnitario: 900 },
    ]
    expect(calcularTotal(lineas)).toBe(6840)
  })

  test('el total de una lista vacía es 0', () => {
    expect(calcularTotal([])).toBe(0)
  })
})

describe('numeroProforma', () => {
  test('combina DNI y fecha en formato AAAAMMDD', () => {
    expect(numeroProforma('02250504T', new Date('2026-07-14T10:00:00Z')))
      .toBe('02250504T-20260714')
  })

  test('normaliza el DNI a mayúsculas y sin espacios', () => {
    expect(numeroProforma(' 02250504t ', new Date('2026-07-14T10:00:00Z')))
      .toBe('02250504T-20260714')
  })
})

describe('nombreArchivo', () => {
  test('antepone el prefijo y la extensión', () => {
    expect(nombreArchivo('02250504T-20260714'))
      .toBe('proforma-02250504T-20260714.pdf')
  })
})

describe('resolverProducto', () => {
  test('devuelve nombre y descripción de un programa', () => {
    const producto = resolverProducto('pro')
    expect(producto.nombre).toBe("Charly's Way Pro - Accelerator Program - Curso Intensivo")
    expect(producto.descripcion.length).toBeGreaterThan(0)
  })

  test('lanza error si el producto no existe', () => {
    expect(() => resolverProducto('inventado')).toThrow(/no existe/i)
  })
})

describe('esquemaProforma', () => {
  test('acepta una proforma válida', () => {
    expect(esquemaProforma.safeParse(proformaValida).success).toBe(true)
  })

  test('rechaza email inválido', () => {
    const datos = { ...proformaValida, consultor: { nombre: 'X', email: 'no-es-email' } }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza cantidad menor que 1', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: 0, precioUnitario: 100 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza precio negativo', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: 1, precioUnitario: -5 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza una proforma sin líneas', () => {
    expect(esquemaProforma.safeParse({ ...proformaValida, lineas: [] }).success).toBe(false)
  })

  test('rechaza productos repetidos en dos líneas', () => {
    const datos = {
      ...proformaValida,
      lineas: [
        { productoId: 'pro', cantidad: 1, precioUnitario: 100 },
        { productoId: 'pro', cantidad: 2, precioUnitario: 100 },
      ],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza un producto que no está en el catálogo', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'inventado', cantidad: 1, precioUnitario: 100 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza una moneda desconocida', () => {
    expect(esquemaProforma.safeParse({ ...proformaValida, moneda: 'JPY' }).success).toBe(false)
  })
})
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pnpm test src/lib/proforma.test.ts`
Expected: FAIL, "Failed to resolve import ./proforma".

- [ ] **Step 3: Implementar el dominio**

`src/lib/proforma.ts`:

```ts
import { z } from 'zod'
import { MONEDAS, PACKS, PROGRAMAS } from '@/data/catalogo'

const idsProducto = [
  ...PROGRAMAS.map((p) => p.id),
  ...PACKS.map((p) => p.id),
] as const

const esquemaLinea = z.object({
  productoId: z.string().refine((id) => idsProducto.includes(id), {
    message: 'Selecciona un programa del catálogo',
  }),
  cantidad: z.number().int().min(1, 'La cantidad mínima es 1'),
  precioUnitario: z.number().min(0, 'El precio no puede ser negativo'),
})

export const esquemaProforma = z
  .object({
    consultor: z.object({
      nombre: z.string().min(1, 'Escribe tu nombre completo'),
      email: z.string().email('Escribe un email válido'),
    }),
    cliente: z.object({
      nombre: z.string().min(1, 'Escribe el nombre del alumno o la empresa'),
      dniCif: z.string().min(1, 'Escribe el DNI o CIF'),
      direccion: z.string().min(1, 'Escribe la dirección'),
      codigoPostal: z.string().min(1, 'Escribe el código postal'),
      localidad: z.string().min(1, 'Escribe la localidad'),
      pais: z.string().min(1, 'Escribe el país'),
    }),
    moneda: z.enum(MONEDAS.map((m) => m.codigo) as [string, ...string[]]),
    lineas: z.array(esquemaLinea).min(1, 'Añade al menos un programa'),
    notas: z.string().default(''),
  })
  .refine(
    (datos) => {
      const ids = datos.lineas.map((l) => l.productoId)
      return new Set(ids).size === ids.length
    },
    {
      message: 'Ese programa ya está en la proforma. Sube la cantidad de la línea existente.',
      path: ['lineas'],
    },
  )

export type DatosProforma = z.infer<typeof esquemaProforma>
export type LineaProforma = DatosProforma['lineas'][number]

export function resolverProducto(id: string): { nombre: string; descripcion: string[] } {
  const programa = PROGRAMAS.find((p) => p.id === id)
  if (programa) {
    return { nombre: programa.nombre, descripcion: programa.descripcion }
  }

  const pack = PACKS.find((p) => p.id === id)
  if (pack) {
    // Un pack renderiza una sola fila: su descripción es la de sus
    // programas componentes, concatenada y separada por una línea en blanco.
    const descripcion = pack.programas.flatMap((programaId, indice) => {
      const componente = PROGRAMAS.find((p) => p.id === programaId)
      if (!componente) throw new Error(`El pack "${pack.id}" referencia un programa que no existe: "${programaId}"`)
      const cabecera = indice === 0 ? [] : ['']
      return [...cabecera, componente.nombre, ...componente.descripcion]
    })
    return { nombre: pack.nombre, descripcion }
  }

  throw new Error(`El producto "${id}" no existe en el catálogo`)
}

const redondear = (valor: number) => Math.round(valor * 100) / 100

export function calcularSubtotal(linea: { cantidad: number; precioUnitario: number }): number {
  return redondear(linea.cantidad * linea.precioUnitario)
}

export function calcularTotal(lineas: { cantidad: number; precioUnitario: number }[]): number {
  return redondear(lineas.reduce((suma, linea) => suma + calcularSubtotal(linea), 0))
}

export function numeroProforma(dniCif: string, fecha: Date): string {
  const identificador = dniCif.trim().toUpperCase().replace(/\s+/g, '')
  const año = fecha.getUTCFullYear()
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getUTCDate()).padStart(2, '0')
  return `${identificador}-${año}${mes}${dia}`
}

export function nombreArchivo(numero: string): string {
  return `proforma-${numero}.pdf`
}
```

- [ ] **Step 4: Ejecutar los tests**

Run: `pnpm test src/lib/proforma.test.ts`
Expected: PASS, todos.

- [ ] **Step 5: Commit**

```bash
git add src/lib/proforma.ts src/lib/proforma.test.ts
git commit -m "feat: dominio de la proforma (validación, cálculo, numeración)"
```

---

### Task 5: Fuentes del PDF

**Files:**
- Create: `src/lib/pdf/fuentes.ts`, `src/lib/pdf/fuentes/Lato-Regular.ttf`, `src/lib/pdf/fuentes/Lato-Bold.ttf`, `src/lib/pdf/fuentes/Antonio-Bold.ttf`
- Test: `src/lib/pdf/fuentes.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `registrarFuentes(): void` — idempotente. Deja registradas las familias `Lato` (400 y 700) y `Antonio` (700) en `@react-pdf/renderer`.

`@react-pdf/renderer` no trae Antonio ni Lato, así que hay que registrarlas desde ficheros. Se leen del disco con `new URL(..., import.meta.url)`, que es el patrón que Vite y el adapter de Vercel rastrean para incluir el fichero en el bundle. Un `src` con URL remota se descartó: haría una petición de red en cada cold start.

- [ ] **Step 1: Descargar las fuentes**

```bash
mkdir -p src/lib/pdf/fuentes
curl -sL -o src/lib/pdf/fuentes/Lato-Regular.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/lato/Lato-Regular.ttf
curl -sL -o src/lib/pdf/fuentes/Lato-Bold.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/lato/Lato-Bold.ttf
curl -sL -o src/lib/pdf/fuentes/Antonio-Bold.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/antonio/Antonio%5Bwght%5D.ttf
file src/lib/pdf/fuentes/*.ttf
```

Expected: los tres son `TrueType Font data`. Si alguna URL devuelve HTML o 404, buscar el fichero correcto en el repo `google/fonts` antes de seguir. Antonio se distribuye como fuente variable; react-pdf la acepta y usará su instancia por defecto.

- [ ] **Step 2: Escribir el test que falla**

`src/lib/pdf/fuentes.test.ts`:

```ts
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
```

- [ ] **Step 3: Ejecutar y ver que falla**

Run: `pnpm test src/lib/pdf/fuentes.test.ts`
Expected: FAIL, "Failed to resolve import ./fuentes".

- [ ] **Step 4: Implementar**

`src/lib/pdf/fuentes.ts`:

```ts
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Font } from '@react-pdf/renderer'

const leer = (nombre: string) =>
  readFileSync(fileURLToPath(new URL(`./fuentes/${nombre}`, import.meta.url)))

let registradas = false

export function registrarFuentes(): void {
  if (registradas) return

  Font.register({
    family: 'Lato',
    fonts: [
      { src: leer('Lato-Regular.ttf'), fontWeight: 400 },
      { src: leer('Lato-Bold.ttf'), fontWeight: 700 },
    ],
  })
  Font.register({
    family: 'Antonio',
    fonts: [{ src: leer('Antonio-Bold.ttf'), fontWeight: 700 }],
  })

  registradas = true
}
```

- [ ] **Step 5: Ejecutar el test**

Run: `pnpm test src/lib/pdf/fuentes.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/pdf
git commit -m "feat: registra las fuentes de marca en el generador de PDF"
```

---

### Task 6: Generador de PDF

**Bloqueante:** el logo debe estar en `src/lib/pdf/assets/logo.png` antes de empezar. Ver la sección "Dependencia externa" arriba.

**Files:**
- Create: `src/lib/pdf/documento.tsx`, `src/lib/pdf/index.ts`
- Test: `src/lib/pdf/index.test.ts`

**Interfaces:**
- Consumes: `registrarFuentes` (Task 5); `resolverProducto`, `calcularSubtotal`, `calcularTotal`, `numeroProforma`, `DatosProforma` (Task 4); `MONEDAS` (Task 3).
- Produces: `generarPdf(datos: DatosProforma, fecha: Date): Promise<Uint8Array>`

Layout, calcado del PDF actual (` formulario-base/pdf-proforma-pag-1.png` y `-pag-2.png`):

**Página 1** — logo arriba a la izquierda; `Fecha: AAAA-MM-DD` arriba a la derecha; línea horizontal azul; título centrado `PROFORMA #<numero>`; otra línea. Dos columnas: `CLIENTE:` a la izquierda (nombre, DNI/CIF, dirección, `CP  localidad`, país) y `EMPRESA:` a la derecha, alineada a la derecha, con: `Institute of Language Skills FZ-LLC`, `TRN: 104266404300003`, `52000282`, `Compass Building, SFFO0754`, `Ras Al Khaimah`, `United Arab Emirates`. Después, una fila por línea de la proforma: cabecera con fondo `#EFEFEF` con el nombre del producto a la izquierda y `<cantidad> × <precio> <símbolo> = <subtotal> <símbolo>` a la derecha, y debajo la descripción sobre fondo `#F5F5F5`. Cierra una barra `#243156` con `TOTAL` y `<total> <símbolo>` en blanco. Debajo, `NOTAS:` y el texto de las notas.

**Página 2** — logo y fecha igual, línea horizontal, y los `datosBancarios` de la moneda elegida, una línea de texto por elemento del array.

Colores: azul de marca `#0B89B0` para el logo y las líneas; `#1F5670` para el texto de cabeceras; `#243156` para la barra del total.

- [ ] **Step 1: Escribir los tests que fallan**

`src/lib/pdf/index.test.ts`:

```ts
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
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pnpm test src/lib/pdf/index.test.ts`
Expected: FAIL, "Failed to resolve import ./index".

- [ ] **Step 3: Implementar el documento**

`src/lib/pdf/documento.tsx`. Usar `Document`, `Page`, `View`, `Text`, `Image` y `StyleSheet` de `@react-pdf/renderer`. Puntos que el test no cubre pero el layout exige:

- La imagen del logo se pasa como `Buffer`: `readFileSync(fileURLToPath(new URL('./assets/logo.png', import.meta.url)))`, igual que las fuentes.
- El bloque de cada línea va envuelto en `<View wrap={false}>` para que una fila no se parta entre páginas; el contenedor de la lista sí puede partir.
- La fecha se formatea `AAAA-MM-DD` en UTC, con la misma lógica que `numeroProforma`.
- El importe se formatea con `new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` y se le concatena el símbolo de la moneda.
- Si `notas` está vacío, la sección `NOTAS:` aparece igualmente (como en el PDF actual), pero sin texto debajo.

`src/lib/pdf/index.ts`:

```ts
import { renderToBuffer } from '@react-pdf/renderer'
import type { DatosProforma } from '@/lib/proforma'
import { DocumentoProforma } from './documento'
import { registrarFuentes } from './fuentes'

export async function generarPdf(datos: DatosProforma, fecha: Date): Promise<Uint8Array> {
  registrarFuentes()
  return renderToBuffer(<DocumentoProforma datos={datos} fecha={fecha} />)
}
```

Como el fichero usa JSX, renombrarlo a `src/lib/pdf/index.tsx` si TypeScript se queja; el import `./index` sigue resolviendo igual.

- [ ] **Step 4: Ejecutar los tests**

Run: `pnpm test src/lib/pdf/index.test.ts`
Expected: PASS, 3 tests.

- [ ] **Step 5: Inspeccionar el PDF a ojo**

```bash
node --input-type=module -e "
import { writeFileSync } from 'node:fs'
const { generarPdf } = await import('./src/lib/pdf/index.tsx')
" 2>/dev/null || true
```

Si ese comando no funciona por la resolución de alias, escribir un test temporal que haga `writeFileSync('/tmp/proforma.pdf', pdf)` y ejecutarlo con `pnpm test`. Abrir `/tmp/proforma.pdf` y **comparar visualmente con ` formulario-base/pdf-proforma-pag-1.png`**: logo, fecha, número de proforma, bloques CLIENTE/EMPRESA con el TRN, filas de programas, barra de total, notas, y página 2 con los datos bancarios. Ajustar el layout hasta que se parezca. Borrar el test temporal antes de commitear.

- [ ] **Step 6: Commit**

```bash
git add src/lib/pdf
git commit -m "feat: generador del PDF de la proforma con tabla multilínea y TRN"
```

---

### Task 7: Cliente de Make

**Files:**
- Create: `src/lib/make.ts`
- Test: `src/lib/make.test.ts`

**Interfaces:**
- Consumes: `DatosProforma`, `calcularSubtotal`, `calcularTotal`, `resolverProducto`, `numeroProforma`, `nombreArchivo` (Task 4).
- Produces:
  - `construirPayload(datos: DatosProforma, pdf: Uint8Array, fecha: Date): PayloadMake`
  - `enviarAMake(payload: PayloadMake, webhookUrl: string): Promise<void>` — lanza `Error` si la respuesta no es ok.

- [ ] **Step 1: Escribir los tests que fallan**

`src/lib/make.test.ts`:

```ts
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
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pnpm test src/lib/make.test.ts`
Expected: FAIL, "Failed to resolve import ./make".

- [ ] **Step 3: Implementar**

`src/lib/make.ts`:

```ts
import {
  calcularSubtotal,
  calcularTotal,
  nombreArchivo,
  numeroProforma,
  resolverProducto,
  type DatosProforma,
} from './proforma'

export type PayloadMake = {
  numeroProforma: string
  fecha: string
  consultor: DatosProforma['consultor']
  cliente: DatosProforma['cliente']
  moneda: string
  total: number
  lineas: { producto: string; cantidad: number; precioUnitario: number; subtotal: number }[]
  notas: string
  nombreArchivo: string
  pdfBase64: string
}

const formatearFecha = (fecha: Date) => fecha.toISOString().slice(0, 10)

export function construirPayload(
  datos: DatosProforma,
  pdf: Uint8Array,
  fecha: Date,
): PayloadMake {
  const numero = numeroProforma(datos.cliente.dniCif, fecha)

  return {
    numeroProforma: numero,
    fecha: formatearFecha(fecha),
    consultor: datos.consultor,
    cliente: datos.cliente,
    moneda: datos.moneda,
    total: calcularTotal(datos.lineas),
    lineas: datos.lineas.map((linea) => ({
      producto: resolverProducto(linea.productoId).nombre,
      cantidad: linea.cantidad,
      precioUnitario: linea.precioUnitario,
      subtotal: calcularSubtotal(linea),
    })),
    notas: datos.notas,
    nombreArchivo: nombreArchivo(numero),
    pdfBase64: Buffer.from(pdf).toString('base64'),
  }
}

export async function enviarAMake(payload: PayloadMake, webhookUrl: string): Promise<void> {
  const respuesta = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!respuesta.ok) {
    throw new Error(`Make devolvió ${respuesta.status}: ${await respuesta.text()}`)
  }
}
```

- [ ] **Step 4: Ejecutar los tests**

Run: `pnpm test src/lib/make.test.ts`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/make.ts src/lib/make.test.ts
git commit -m "feat: cliente del webhook de Make"
```

---

### Task 8: Endpoint de la proforma

**Files:**
- Create: `src/pages/api/proforma.ts`, `src/lib/sesion.ts`
- Test: `src/pages/api/proforma.test.ts`

**Interfaces:**
- Consumes: `esquemaProforma` (Task 4), `generarPdf` (Task 6), `construirPayload` + `enviarAMake` (Task 7).
- Produces:
  - `src/lib/sesion.ts`: `COOKIE_SESION = 'cw_proforma_sesion'`, `tokenSesion(password: string): string` (SHA-256 en hex), `estaAutenticado(cookieValor: string | undefined, password: string): boolean`.
  - `POST /api/proforma` → `200 { ok: true, numeroProforma }` · `401` sin sesión · `400` payload inválido · `502` si Make falla · `500` si el PDF revienta.

- [ ] **Step 1: Escribir los tests que fallan**

`src/pages/api/proforma.test.ts`:

```ts
import { beforeEach, expect, test, vi } from 'vitest'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'

vi.mock('@/lib/pdf/index', () => ({
  generarPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])),
}))
vi.mock('@/lib/make', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/make')>()),
  enviarAMake: vi.fn(async () => {}),
}))

const { POST } = await import('./proforma')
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
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pnpm test src/pages/api/proforma.test.ts`
Expected: FAIL, no existen `@/lib/sesion` ni `./proforma`.

- [ ] **Step 3: Implementar la sesión**

`src/lib/sesion.ts`:

```ts
import { createHash, timingSafeEqual } from 'node:crypto'

export const COOKIE_SESION = 'cw_proforma_sesion'

export function tokenSesion(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export function estaAutenticado(cookieValor: string | undefined, password: string): boolean {
  if (!cookieValor || !password) return false

  const esperado = Buffer.from(tokenSesion(password))
  const recibido = Buffer.from(cookieValor)
  if (esperado.length !== recibido.length) return false

  return timingSafeEqual(esperado, recibido)
}
```

- [ ] **Step 4: Implementar el endpoint**

`src/pages/api/proforma.ts`:

```ts
import type { APIRoute } from 'astro'
import { construirPayload, enviarAMake } from '@/lib/make'
import { generarPdf } from '@/lib/pdf/index'
import { esquemaProforma } from '@/lib/proforma'
import { COOKIE_SESION, estaAutenticado } from '@/lib/sesion'

export const prerender = false

const json = (cuerpo: unknown, status: number) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

function leerCookie(request: Request, nombre: string): string | undefined {
  const cabecera = request.headers.get('cookie') ?? ''
  for (const trozo of cabecera.split(';')) {
    const [clave, ...resto] = trozo.trim().split('=')
    if (clave === nombre) return resto.join('=')
  }
  return undefined
}

export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  const webhookUrl = import.meta.env.MAKE_WEBHOOK_URL ?? process.env.MAKE_WEBHOOK_URL ?? ''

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
    console.error('Fallo al generar el PDF', error)
    return json({ error: 'No se ha podido generar el PDF.' }, 500)
  }

  const payload = construirPayload(resultado.data, pdf, fecha)

  try {
    await enviarAMake(payload, webhookUrl)
  } catch (error) {
    console.error('Fallo al enviar a Make', error)
    return json(
      { error: 'La proforma se ha generado pero no se ha podido guardar. Inténtalo de nuevo.' },
      502,
    )
  }

  return json({ ok: true, numeroProforma: payload.numeroProforma }, 200)
}
```

- [ ] **Step 5: Ejecutar los tests**

Run: `pnpm test src/pages/api/proforma.test.ts`
Expected: PASS, 4 tests.

- [ ] **Step 6: Commit**

```bash
git add src/pages/api/proforma.ts src/pages/api/proforma.test.ts src/lib/sesion.ts
git commit -m "feat: endpoint que genera la proforma y la envía a Make"
```

---

### Task 9: Puerta de contraseña

**Files:**
- Create: `src/pages/api/login.ts`, `src/pages/login.astro`, `src/middleware.ts`, `src/layouts/Layout.astro`
- Test: `src/pages/api/login.test.ts`

**Interfaces:**
- Consumes: `COOKIE_SESION`, `tokenSesion`, `estaAutenticado` (Task 8).
- Produces: `POST /api/login` con `{ password }` → `200` + cookie `cw_proforma_sesion` (httpOnly, sameSite lax, secure en producción, 30 días) · `401` si la contraseña no coincide. Middleware que redirige a `/login` cualquier petición a `/` sin sesión válida.

- [ ] **Step 1: Escribir los tests que fallan**

`src/pages/api/login.test.ts`:

```ts
import { beforeEach, expect, test, vi } from 'vitest'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'
import { POST } from './login'

beforeEach(() => vi.stubEnv('APP_PASSWORD', 'secreta'))

const peticion = (password: string) =>
  POST({
    request: new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }),
  } as never)

test('con la contraseña correcta devuelve 200 y pone la cookie', async () => {
  const respuesta = await peticion('secreta')

  expect(respuesta.status).toBe(200)
  const cookie = respuesta.headers.get('set-cookie') ?? ''
  expect(cookie).toContain(`${COOKIE_SESION}=${tokenSesion('secreta')}`)
  expect(cookie).toContain('HttpOnly')
})

test('con la contraseña incorrecta devuelve 401 y no pone cookie', async () => {
  const respuesta = await peticion('otra')

  expect(respuesta.status).toBe(401)
  expect(respuesta.headers.get('set-cookie')).toBeNull()
})
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `pnpm test src/pages/api/login.test.ts`
Expected: FAIL, "Failed to resolve import ./login".

- [ ] **Step 3: Implementar el endpoint de login**

`src/pages/api/login.ts`:

```ts
import type { APIRoute } from 'astro'
import { COOKIE_SESION, tokenSesion } from '@/lib/sesion'

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  const cuerpo = await request.json().catch(() => ({}) as Record<string, unknown>)

  if (!password || cuerpo.password !== password) {
    return new Response(JSON.stringify({ error: 'Contraseña incorrecta' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const treintaDias = 60 * 60 * 24 * 30
  const seguro = import.meta.env.PROD ? ' Secure;' : ''

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `${COOKIE_SESION}=${tokenSesion(password)}; Path=/; HttpOnly; SameSite=Lax;${seguro} Max-Age=${treintaDias}`,
    },
  })
}
```

- [ ] **Step 4: Ejecutar los tests**

Run: `pnpm test src/pages/api/login.test.ts`
Expected: PASS, 2 tests.

- [ ] **Step 5: Middleware**

`src/middleware.ts`:

```ts
import { defineMiddleware } from 'astro:middleware'
import { COOKIE_SESION, estaAutenticado } from '@/lib/sesion'

const PUBLICAS = ['/login', '/api/login']

export const onRequest = defineMiddleware((contexto, siguiente) => {
  const ruta = contexto.url.pathname
  if (PUBLICAS.includes(ruta)) return siguiente()

  const password = import.meta.env.APP_PASSWORD ?? process.env.APP_PASSWORD ?? ''
  if (estaAutenticado(contexto.cookies.get(COOKIE_SESION)?.value, password)) {
    return siguiente()
  }

  // El endpoint de la proforma responde su propio 401; solo redirigimos páginas.
  if (ruta.startsWith('/api/')) return siguiente()

  return contexto.redirect('/login')
})
```

- [ ] **Step 6: Layout y pantalla de login**

`src/layouts/Layout.astro`: `<html lang="es">`, `<meta charset>`, viewport, título "Crear proforma · Charly's Way", importa `@/styles/global.css`, carga Antonio y Lato desde Google Fonts, y un `<slot />` dentro de un `<main class="mx-auto w-full max-w-3xl px-4 py-10">`.

`src/pages/login.astro`: dentro del layout, una `Card` con `<h1>Crear proforma</h1>`, un input de contraseña (`type="password"`, alto 56px, borde `#E5DED1`) y un botón naranja "Entrar" de 48px. Un `<script>` inline hace `fetch('/api/login', { method: 'POST', body: JSON.stringify({ password }) })`; si responde ok, `location.href = '/'`; si no, muestra el mensaje de error en `#C53A1F`.

- [ ] **Step 7: Comprobar a mano**

```bash
echo "APP_PASSWORD=secreta" > .env
echo "MAKE_WEBHOOK_URL=https://example.com/hook" >> .env
pnpm astro dev --background
```

Abrir `http://localhost:4321/`: debe redirigir a `/login`. Con contraseña incorrecta, mensaje de error. Con `secreta`, entra a `/`. Parar con `pnpm astro dev stop`.

- [ ] **Step 8: Commit**

```bash
git add src/middleware.ts src/pages/login.astro src/pages/api/login.ts src/pages/api/login.test.ts src/layouts
git commit -m "feat: puerta de contraseña compartida"
```

---

### Task 10: Formulario

**Files:**
- Create: `src/components/formulario-proforma.tsx`, `src/components/lineas-programa.tsx`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `esquemaProforma`, `type DatosProforma` (Task 4); `PROGRAMAS`, `PACKS`, `MONEDAS` (Task 3); componentes de `@/components/ui/*` (Task 2); `POST /api/proforma` (Task 8).
- Produces: la isla `<FormularioProforma client:load />`.

Estructura visual, siguiendo el formulario actual (` formulario-base/primera-parte-formulario.png` y `segunda parte formulario.png`):

1. `<h1>Crear proforma</h1>`.
2. **Datos del consultor**: "Email para recibir el pdf" (hint: "Añade aquí tu correo para poder revisar la proforma antes de enviársela al cliente.") y "Tu nombre completo (Consultor o Tutor)" (hint: "Esto no aparecerá en la proforma.").
3. **Programas**: `<LineasPrograma />` — `useFieldArray` de React Hook Form. Cada línea: `Select` de producto (con `SelectGroup` "Programas" y, si `PACKS.length > 0`, otro "Packs"), `Input` numérico de cantidad (mín. 1, por defecto 1) e `Input` numérico de precio unitario. Botón de borrar por línea, deshabilitado cuando solo queda una. Botón "Añadir programa" debajo. A la derecha, el total en vivo: `calcularTotal(lineas)` formateado con el símbolo de la moneda seleccionada (o sin símbolo si aún no se ha elegido).
4. **Datos del alumno**: nombre o empresa, DNI/CIF, dirección, código postal y localidad en dos columnas, país, y el `Select` de moneda ("Elige la moneda de pago para que aparezcan los datos de transferencia en la proforma").
5. Textarea "¿Quieres añadir alguna nota personalizada?".
6. Botón "Enviar" naranja. Mientras se envía: deshabilitado y con texto "Generando…".

Al enviar: `fetch('/api/proforma', ...)`. Si `ok`, `toast.success` con el número de proforma y **se resetea el formulario**. Si falla, `toast.error` con el mensaje del servidor y **los datos se conservan** (no resetear nunca en el camino de error). El estado 401 muestra "Tu sesión ha caducado" y redirige a `/login`.

- [ ] **Step 1: Escribir el formulario**

Usar `useForm<DatosProforma>({ resolver: zodResolver(esquemaProforma), defaultValues: { lineas: [{ productoId: '', cantidad: 1, precioUnitario: 0 }], notas: '' } })`. Los inputs numéricos se registran con `{ valueAsNumber: true }` para que Zod reciba números y no strings.

- [ ] **Step 2: Montar la isla en la página**

`src/pages/index.astro`:

```astro
---
import Layout from '@/layouts/Layout.astro'
import { FormularioProforma } from '@/components/formulario-proforma'
export const prerender = false
---

<Layout>
  <FormularioProforma client:load />
</Layout>
```

Añadir `<Toaster />` de `sonner` dentro de la isla, no en el Astro, para que comparta el árbol de React.

- [ ] **Step 3: Comprobar que compila**

Run: `pnpm astro check`
Expected: 0 errores.

- [ ] **Step 4: Probarlo a mano de punta a punta**

Levantar un receptor falso del webhook para no depender de Make todavía:

```bash
node --input-type=module -e "
import { createServer } from 'node:http'
createServer((req, res) => {
  let cuerpo = ''
  req.on('data', (trozo) => { cuerpo += trozo })
  req.on('end', () => {
    const datos = JSON.parse(cuerpo)
    console.log('recibido:', datos.numeroProforma, datos.total, datos.lineas.length, 'líneas, pdf de', datos.pdfBase64.length, 'chars')
    require('node:fs').writeFileSync('/tmp/recibido.pdf', Buffer.from(datos.pdfBase64, 'base64'))
    res.end('ok')
  })
}).listen(3999, () => console.log('escuchando en 3999'))
" &
```

Poner `MAKE_WEBHOOK_URL=http://localhost:3999` en `.env`, arrancar `pnpm astro dev --background`, entrar con la contraseña, rellenar el formulario con **dos programas y cantidades distintas**, enviar. Comprobar: el toast de éxito sale, la consola del receptor imprime el número y las 2 líneas, y `/tmp/recibido.pdf` se abre y muestra las dos filas, el total correcto, el TRN y la página de datos bancarios de la moneda elegida.

Después: `pnpm astro dev stop` y matar el receptor.

- [ ] **Step 5: Commit**

```bash
git add src/components src/pages/index.astro
git commit -m "feat: formulario con líneas de programa múltiples y total en vivo"
```

---

### Task 11: Documentación de despliegue y de Make

**Files:**
- Create: `README.md`, `docs/make-escenario.md`
- Modify: `CLAUDE.md` (sección de variables de entorno)

- [ ] **Step 1: `docs/make-escenario.md`**

Documentar, para quien monte el escenario en Make:

- **Módulo 1 — Webhooks > Custom webhook.** Copiar la URL generada y ponerla en `MAKE_WEBHOOK_URL`. Pegar el JSON de ejemplo (el de la spec, sección "Contrato con Make") en "Determine data structure" para que Make aprenda el esquema.
- **Módulo 2 — Google Drive > Upload a file.** Carpeta: la de proformas. Nombre del fichero: `{{1.nombreArchivo}}`. Datos del fichero: `{{base64Decode(1.pdfBase64)}}`.
- **Módulo 3 — Email > Send an email** (o Gmail). Para: `{{1.consultor.email}}`. Asunto: `Proforma {{1.numeroProforma}} — {{1.cliente.nombre}}`. Adjunto: el fichero del módulo 2.

Incluir la tabla de campos del payload con su tipo, para que se puedan mapear sin abrir el código.

- [ ] **Step 2: `README.md`**

Qué es, cómo arrancarlo (`pnpm install`, `.env` a partir de `.env.example`, `pnpm astro dev --background`), cómo correr los tests (`pnpm test`), y **cómo añadir un pack**: editar `src/data/catalogo.ts`, añadir `{ id, nombre, programas: ['pro', 'essential'] }` a `PACKS`; no hay que tocar nada más, el selector y el PDF lo recogen solos. Añadir también cómo cambiar el texto de un programa (mismo fichero) y las variables de entorno que hay que configurar en Vercel (`MAKE_WEBHOOK_URL`, `APP_PASSWORD`).

- [ ] **Step 3: Ejecutar la suite completa**

Run: `pnpm test && pnpm astro check && pnpm build`
Expected: todos los tests pasan, 0 errores de tipos, build correcto.

- [ ] **Step 4: Commit**

```bash
git add README.md docs/make-escenario.md CLAUDE.md
git commit -m "docs: despliegue, variables de entorno y escenario de Make"
```
