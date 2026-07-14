# Formulario de proformas — Diseño

Fecha: 2026-07-14
Estado: aprobado (pendiente de plan de implementación)

## Problema

El formulario actual de creación de proformas (embed sin código propio) tiene dos límites que obligan a los consultores a pedir ayuda a administración, con esperas de horas que frenan la venta:

1. Solo ofrece los 8 programas principales, no los packs, que ya se venden.
2. Solo permite una proforma por curso único: una venta a empresa con "3 PRO + 2 Essential" hay que montarla a mano.

Además, Marisa pide que el TRN de la empresa (`104266404300003`) aparezca en las proformas.

## Objetivo

Una web app propia donde el consultor genere su proforma sin depender de nadie: varios programas por proforma, cantidades por programa, packs, y el PDF resultante guardado automáticamente en Drive.

## Alcance

Dentro:

- Formulario web con líneas de programa múltiples (producto + cantidad + precio unitario).
- Catálogo de los 8 programas con su descripción para el PDF.
- Estructura de packs lista, con el listado vacío (los datos llegarán después).
- Generación del PDF de 2 páginas en el servidor.
- Envío del PDF a Make, que lo guarda en Drive y se lo manda por email al consultor.
- Puerta de acceso por contraseña compartida.

Fuera:

- Login por usuario e historial de proformas.
- Numeración contable secuencial.
- Vista previa del PDF antes de enviar.
- Edición del layout del PDF sin tocar código.

## Decisiones tomadas

| Decisión | Elección | Motivo |
|---|---|---|
| Dónde se genera el PDF | En la web app; Make solo hace de nexo con Drive | La tabla de líneas variables es justo lo que una plantilla de Make hace mal |
| Precio | Libre por línea, numérico | Permite negociar descuentos; el símbolo lo aporta la moneda |
| Packs | Combinación de programas existentes, con nombre propio | Una fila en el PDF, descripción derivada de sus componentes |
| Número de proforma | `<DNI/CIF>-<AAAAMMDD>` | Trazable al cliente y sin colisiones de nombre en Drive |
| Tras Enviar | Sin vista previa: envío directo, Make manda el email | Igual que el flujo que ya conocen |
| Acceso | Contraseña compartida en variable de entorno | La trazabilidad ya la da el nombre/email del consultor en el PDF |
| Hosting | Vercel | Encaja con Astro en modo servidor |

## Arquitectura

Astro con `output: 'server'` y adapter de Vercel. El formulario es una isla de React (`client:load`); el resto de la página es Astro estático.

Tres módulos con fronteras claras:

### `src/data/catalogo.ts` — datos puros

Sin lógica, sin dependencias. Único punto de edición cuando cambie un texto o se añada un pack.

```ts
type Programa = { id: string; nombre: string; descripcion: string[] }
type Pack     = { id: string; nombre: string; programas: string[] }  // ids de Programa
type Moneda   = { codigo: 'EUR'|'USD'|'GBP'|'AED'; simbolo: string; datosBancarios: string }
```

Programas (nombre completo tal como aparece hoy en el selector):

- Charly's Way Basic
- Charly's Way Essential
- Charly's Way Pro - Accelerator Program - Curso Intensivo
- Charly's Way Prime - Curso Formación en Inglés
- Charly's Way Platinum - Curso Formación en Inglés
- Charly's Way Exclusive Program
- Charly's Way Private
- Charly's Way Plus

Las descripciones salen literales de `formulario-base/Info-programas.md`. Los datos bancarios de las 4 monedas, literales de `formulario-base/info-pagos.md`.

`packs: []` — se rellena cuando lleguen los datos. Un pack renderiza una sola fila en el PDF cuya descripción es la concatenación de las descripciones de sus programas componentes.

### `src/lib/pdf/` — generador

Entrada: un objeto `Proforma` ya validado. Salida: `Uint8Array`. No conoce HTTP ni Make.

Implementado con `@react-pdf/renderer` (no Puppeteer: un Chromium en serverless dispara el tamaño de función y los cold starts). La tabla de líneas pagina sola cuando no cabe.

### `src/pages/api/proforma.ts` — endpoint

1. Comprueba la contraseña compartida (también en servidor, no solo en el front).
2. Valida el payload con el mismo esquema Zod que usa el formulario.
3. Genera el PDF.
4. Hace POST al webhook de Make con el PDF en base64.
5. Devuelve ok/error.

`MAKE_WEBHOOK_URL` y `APP_PASSWORD` son variables de entorno de servidor; nunca llegan al navegador.

Flujo completo: `formulario React → POST /api/proforma → genera PDF → POST webhook Make → Make sube a Drive + email al consultor`.

## Formulario

Tres secciones, con shadcn/ui (`Form`, `Input`, `Select`, `Button`, `Card`, `Textarea`, `Sonner`) sobre React Hook Form + Zod.

**Datos del consultor** — email para recibir el PDF, nombre completo. Ninguno de los dos aparece en la proforma.

**Programas** — lista de líneas. Cada línea: selector de producto (programas y packs en dos grupos del desplegable), cantidad, precio unitario. Botón "Añadir programa"; total calculado en vivo con el símbolo de la moneda elegida. Siempre queda al menos una línea. Un mismo producto no puede repetirse en dos líneas: se avisa y se sugiere subir la cantidad de la línea existente.

Cambio respecto al formulario actual: el precio deja de ser texto libre con símbolo (`1680 €`) y pasa a ser numérico. El símbolo lo aporta la moneda. Sin esto no se puede sumar el total.

**Datos del alumno** — nombre completo o empresa, DNI/CIF, dirección, código postal, localidad, país, moneda de pago, y la nota personalizada opcional.

Estilos desde el design system: CTA naranja `#F47149`, azul de marca `#0B89B0`, fondos crema, Antonio (display) y Lato (cuerpo), inputs de 56px, tap targets ≥48px, foco visible naranja.

## PDF

**Página 1** — logo, fecha, título `PROFORMA #<DNI>-<AAAAMMDD>`. Bloque CLIENTE a la izquierda; bloque EMPRESA a la derecha, ahora con el **TRN `104266404300003`** debajo del nombre de la sociedad.

Tabla: una fila por línea de la proforma. Cabecera gris con el nombre del producto y, a la derecha, `cantidad × precio = subtotal`. Debajo, la descripción del producto. Cierra la barra azul oscuro del TOTAL con la suma y el símbolo de la moneda. Debajo, el bloque NOTAS.

**Página 2** — los datos bancarios de la moneda elegida, sin cambios respecto al PDF actual.

## Contrato con Make

El escenario de Make es nuevo. El endpoint envía al webhook:

```json
{
  "numeroProforma": "02250504T-20260714",
  "fecha": "2026-07-14",
  "consultor": { "nombre": "...", "email": "..." },
  "cliente": {
    "nombre": "...", "dniCif": "...", "direccion": "...",
    "codigoPostal": "...", "localidad": "...", "pais": "..."
  },
  "moneda": "EUR",
  "total": 5040,
  "lineas": [
    { "producto": "Charly's Way Pro - Accelerator Program - Curso Intensivo",
      "cantidad": 3, "precioUnitario": 1680, "subtotal": 5040 }
  ],
  "notas": "...",
  "nombreArchivo": "proforma-02250504T-20260714.pdf",
  "pdfBase64": "JVBERi0xLjcK..."
}
```

Escenario a montar: **Webhook → Google Drive "Upload a file"** (decodificando `pdfBase64`, con `nombreArchivo`) **→ Email** al `consultor.email` con el PDF adjunto.

Los campos sueltos (cliente, total, moneda) viajan aunque el PDF ya los contenga, para poder usarlos en el asunto del correo o volcarlos a una hoja de cálculo más adelante.

## Errores

- **Validación**: el mismo esquema Zod en cliente y servidor. Errores por campo bajo cada input.
- **Contraseña incorrecta**: 401 desde el endpoint, mensaje en la pantalla de acceso.
- **Make caído o webhook fallando**: el endpoint devuelve 502; el formulario mantiene los datos introducidos y muestra un toast con opción de reintentar. Nunca se pierde lo escrito.
- **Fallo al generar el PDF**: 500 con mensaje genérico al usuario y el error real en los logs del servidor.

## Testing

- **Catálogo**: los ids de `programas` referenciados por cada pack existen.
- **Cálculo**: subtotales y total, incluidos decimales y cantidades > 1.
- **Zod**: rechaza líneas duplicadas, cantidades ≤ 0, precios negativos, email inválido, moneda desconocida.
- **PDF**: se genera un `Uint8Array` no vacío con 2 páginas para 1 línea y para 10 líneas (paginación).
- **Endpoint**: 401 sin contraseña; 400 con payload inválido; 502 si el webhook falla (mock).
