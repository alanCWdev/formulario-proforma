# Formulario de proformas — Charly's Way

Aplicación web para que los consultores de Charly's Way generen proformas de sus programas
formativos. El consultor rellena los datos del cliente, elige los programas o packs
contratados y sus precios; la aplicación genera un PDF con la proforma y lo envía a un
escenario de [Make](https://www.make.com) que lo guarda en Google Drive y lo remite por
email al propio consultor.

Está construida con [Astro](https://docs.astro.build) (modo `server`, desplegada en Vercel)
con componentes de React para el formulario, validación con [Zod](https://zod.dev) y
generación de PDF con [`@react-pdf/renderer`](https://react-pdf.org).

## Cómo funciona, a alto nivel

1. El consultor accede al formulario protegido por una contraseña compartida (ver
   [Autenticación](#autenticación)).
2. Rellena sus datos, los del cliente, la divisa y una o varias líneas de programa/pack con
   cantidad y precio.
3. Al enviar el formulario, `POST /api/proforma` (`src/pages/api/proforma.ts`) valida los
   datos, genera el PDF (`src/lib/pdf`) y construye el payload que se envía al webhook de
   Make (`src/lib/make.ts`).
4. El escenario de Make sube el PDF a Drive y avisa por email al consultor. Cómo montar ese
   escenario está documentado en [`docs/make-escenario.md`](docs/make-escenario.md).

## Requisitos

- Node.js (versión compatible con Astro 7 y las dependencias del `package.json`).
- [pnpm](https://pnpm.io) como gestor de paquetes.

## Arrancar el proyecto en local

```bash
pnpm install
cp .env.example .env
```

Edita `.env` y rellena `MAKE_WEBHOOK_URL` y `APP_PASSWORD` (ver
[Variables de entorno](#variables-de-entorno)).

Arranca el servidor de desarrollo:

```bash
pnpm astro dev --background
```

Esto lanza el servidor en segundo plano. Para gestionarlo:

```bash
pnpm astro dev status   # ver si está corriendo
pnpm astro dev logs     # ver los logs
pnpm astro dev stop     # detenerlo
```

## Tests

El proyecto usa [Vitest](https://vitest.dev). Para correr toda la suite:

```bash
pnpm test
```

También conviene comprobar los tipos y que el build de producción funciona antes de
desplegar:

```bash
pnpm exec astro check
pnpm build
```

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `MAKE_WEBHOOK_URL` | URL del webhook del escenario de Make al que se envía cada proforma (payload y PDF en base64). Se obtiene al crear el módulo "Custom webhook" en Make; ver [`docs/make-escenario.md`](docs/make-escenario.md). |
| `APP_PASSWORD` | Contraseña compartida para acceder al formulario. La compara `src/lib/sesion.ts` de forma segura (hash + comparación en tiempo constante) contra la cookie de sesión que crea `src/pages/api/login.ts`. |

En local se configuran en `.env` (a partir de `.env.example`). **En Vercel**, hay que darlas
de alta como variables de entorno del proyecto (Project Settings → Environment Variables)
para los entornos que corresponda (Production/Preview/Development), ya que `.env` no se
despliega.

## Autenticación

El acceso al formulario está protegido por una única contraseña compartida (`APP_PASSWORD`),
sin usuarios individuales. `src/middleware.ts` redirige a `/login` cualquier ruta de página
que no tenga la cookie de sesión válida; las rutas `/login` y `/api/login` quedan siempre
públicas, y las rutas de API devuelven su propio `401` en vez de redirigir.

## Generación del PDF: logo y fuentes incrustados

El logo y las fuentes del PDF se importan con el sufijo `?inline` de Vite, que los convierte
en data-URIs dentro del bundle en tiempo de build. Esto es crítico para que funcionen en
producción:

- **Logo**: `src/lib/pdf/assets/logo.png`
- **Fuentes**: `src/lib/pdf/fuentes/*.ttf` (Antonio-Bold, Lato-Bold, Lato-Regular)

Importar archivos con `?inline`:

```ts
import LOGO from './assets/logo.png?inline'
import LatoRegular from './fuentes/Lato-Regular.ttf?inline'
```

**Por qué**: leerlos en runtime con `readFileSync(new URL(..., import.meta.url))` funciona
en desarrollo local pero falla en producción. Vite no emite el binario al bundle y la ruta
no existe dentro de la función serverless de Vercel (error `ENOENT` al arrancar).

**Para cambiar el logo o añadir una fuente**: reemplaza el archivo en su carpeta y mantén
el `?inline` en el import. El logo se carga en `Cabecera` (`src/lib/pdf/documento.tsx`); las
fuentes se registran en `registrarFuentes()` (`src/lib/pdf/fuentes.ts`).

Ver comentarios en ambos archivos para más contexto.

## Catálogo: cómo añadir un pack

El catálogo de programas, packs y divisas vive en un único fichero:
**`src/data/catalogo.ts`**. Todo lo demás (el selector de productos del formulario, el
cálculo de totales y el PDF) lee de ahí, así que añadir contenido no requiere tocar ningún
otro fichero.

Los packs son combinaciones con nombre propio de varios programas ya existentes. Hoy
`PACKS` está vacío a propósito (todavía no hay ninguno definido). Para añadir uno, edita el
array `PACKS` en `src/data/catalogo.ts`:

```ts
export const PACKS: Pack[] = [
  {
    id: 'pack-pro-essential',
    nombre: "Charly's Way Pro + Essential",
    programas: ['pro', 'essential'], // ids de PROGRAMAS que incluye el pack
  },
]
```

Con eso:

- El pack aparece automáticamente en el selector de productos del formulario, junto a los
  programas sueltos.
- En el PDF, el pack se renderiza como **una sola fila** cuya descripción concatena la
  descripción de cada uno de los programas que lo componen (ver `resolverProducto` en
  `src/lib/proforma.ts`).
- Los `id` de `programas` deben existir en el array `PROGRAMAS`; si un pack referencia un id
  que no existe, `resolverProducto` lanza un error al intentar generar el PDF.

No hace falta tocar el formulario, el esquema de validación ni el generador de PDF: todos
derivan sus opciones y textos de `PROGRAMAS`/`PACKS`.

## Catálogo: cómo cambiar el texto de un programa

También en `src/data/catalogo.ts`, cada entrada de `PROGRAMAS` tiene:

```ts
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
```

- `nombre` es el nombre comercial que aparece en el selector del formulario y en el PDF.
- `descripcion` es un array de líneas de texto; cada elemento se imprime como una línea
  separada en el PDF (usar una cadena vacía `''` para dejar una línea en blanco).

Para cambiar el texto de un programa, edita directamente `nombre` y/o `descripcion` de la
entrada correspondiente. **No cambies el `id`** de un programa que ya se esté usando: es la
clave que enlaza las líneas de la proforma, el catálogo y (si aplica) los packs que lo
referencian en su array `programas`.

## Estructura del proyecto (resumen)

- `src/pages/index.astro` — formulario principal.
- `src/pages/login.astro` y `src/pages/api/login.ts` — pantalla y endpoint de acceso con
  contraseña.
- `src/pages/api/proforma.ts` — endpoint que valida los datos, genera el PDF y los envía a
  Make.
- `src/lib/proforma.ts` — esquema de validación (Zod) y cálculos (subtotales, total, número
  de proforma, nombre de archivo).
- `src/lib/make.ts` — construcción del payload enviado al webhook de Make y el envío en sí.
- `src/lib/pdf/` — generación del PDF de la proforma.
- `src/lib/sesion.ts` — lógica de autenticación por contraseña compartida.
- `src/middleware.ts` — protege las rutas de página detrás del login.
- `src/data/catalogo.ts` — programas, packs y divisas (ver secciones de catálogo arriba).
- `docs/make-escenario.md` — cómo montar el escenario de Make paso a paso.
