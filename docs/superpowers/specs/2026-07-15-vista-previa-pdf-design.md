# Vista previa del PDF en el navegador

## Objetivo

Permitir que el usuario vea el PDF de la proforma antes de enviarlo, sin salir del
formulario y sin que la previsualización tenga ningún efecto sobre Make.

## Contexto

`generarPdf()` (`src/lib/pdf/index.tsx`) ya está aislado del envío: `/api/proforma`
lo llama y después pasa los bytes a `construirPayload()` + `enviarAMake()`. El número
de proforma es determinista (`numeroProforma(dniCif, fecha)`), no un contador, así que
generar el PDF dos veces el mismo día produce el mismo número y la previsualización es
fiel al documento que acabará enviándose.

## Endpoint

`POST /api/proforma/vista-previa` (`src/pages/api/proforma/vista-previa.ts`,
`prerender = false`).

Misma secuencia que `/api/proforma` hasta generar el PDF:

1. Comprueba la cookie de sesión con `estaAutenticado()`. Sin sesión válida → 401 JSON.
2. Valida el cuerpo con `esquemaProforma`. Datos inválidos → 400 JSON con los detalles.
3. Llama a `generarPdf(datos, new Date())`. Si falla → 500 JSON.

Ahí se detiene: **no** llama a `construirPayload()` ni a `enviarAMake()`. Responde 200
con los bytes del PDF, `Content-Type: application/pdf` y
`Content-Disposition: inline; filename="..."` (mismo nombre que usa `nombreArchivo()`).

### Refactor de apoyo

`leerCookie()` y el helper `json()` viven hoy dentro de `src/pages/api/proforma.ts` y
harían falta también aquí. Se mueven a `src/lib/sesion.ts` (`leerCookie`) y
`src/lib/utils.ts` (`json`), y los consumen `login.ts`, `proforma.ts` y el endpoint
nuevo. Es el único cambio fuera del alcance estricto de la feature.

## Interfaz

Botón secundario **"Previsualizar"** (`type="button"`) junto a "Crear proforma", con su
propio estado de carga independiente de `formState.isSubmitting`, para que los dos
botones no se bloqueen entre sí.

Flujo al pulsarlo:

1. Se abre de forma **síncrona** una pestaña en blanco si el dispositivo es móvil (ver
   punto 4). Tiene que ser antes de cualquier `await` o el bloqueador de popups la mata.
2. Se valida el formulario con las mismas reglas que el envío (`esquemaProforma`). Si
   falta algo, se marcan los campos en rojo, se cierra la pestaña que se hubiera abierto
   y no se muestra nada más.
3. Se hace `POST` al endpoint y la respuesta se convierte en un `blob:` URL.
4. El destino depende de `matchMedia('(min-width: 768px)')`, evaluado en el clic:
   - **Escritorio**: `Dialog` con el PDF en un `<iframe>` a pantalla casi completa. Al
     cerrarlo se libera el blob con `URL.revokeObjectURL`.
   - **Móvil**: se asigna la URL a la pestaña abierta en el paso 1. Los PDF embebidos en
     `iframe` se comportan mal en móvil; el visor nativo del navegador no.

Errores, reutilizando los toasts existentes: 401 → `toast.error` y redirección a
`/login` a los 2 s; cualquier otro fallo → `toast.error` con el mensaje del servidor.
El formulario **no** se resetea nunca al previsualizar.

Requiere añadir el componente `dialog` de shadcn. `radix-ui` ya es una dependencia del
proyecto, así que no entran dependencias nuevas.

## Tests

`tests/pages/api/vista-previa.test.ts`, siguiendo el patrón de
`tests/pages/api/proforma.test.ts`:

- Sin cookie de sesión → 401.
- Cuerpo que no pasa el esquema → 400.
- Datos válidos → 200, `Content-Type: application/pdf` y bytes que empiezan por `%PDF`.
- No se llama a `enviarAMake` en ningún caso.
