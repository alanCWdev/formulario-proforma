# Escenario de Make

Esta guía explica cómo montar en [Make](https://www.make.com) el escenario que recibe los
datos de cada proforma, guarda el PDF en Google Drive y avisa por email al consultor. Está
pensada para montarse desde cero sin necesidad de abrir el código: todo lo que necesitas
mapear está en la tabla de campos más abajo.

El formulario envía **un único POST** a la URL del webhook con toda la información de la
proforma, incluido el PDF ya generado (en base64). El escenario en Make solo tiene que:

1. Recibir ese POST (módulo Webhook).
2. Subir el PDF a la carpeta de proformas en Google Drive.
3. Enviar un email al consultor con el PDF adjunto.

## Módulo 1 — Webhooks > Custom webhook

1. Crea un escenario nuevo en Make y añade el módulo **Webhooks > Custom webhook**.
2. Dale un nombre (por ejemplo, `Proforma recibida`) y guárdalo.
3. Make te mostrará la URL generada para este webhook. Cópiala: es el valor que hay que
   poner en la variable de entorno `MAKE_WEBHOOK_URL` de la aplicación (ver el `README.md`
   del proyecto, sección "Variables de entorno").
4. Pulsa **"Determine data structure"** (o "Redetermine data structure") y pega el JSON de
   ejemplo de la sección siguiente. Make analizará ese JSON y creará automáticamente el
   esquema de campos disponibles para los siguientes módulos (aparecerán como
   `{{1.campo}}`).

### JSON de ejemplo para "Determine data structure"

Este es exactamente el formato que envía la aplicación (con datos de ejemplo realistas).
Pégalo tal cual en el editor de estructura de datos del webhook:

```json
{
  "numeroProforma": "02250504T-20260714",
  "fecha": "2026-07-14",
  "consultor": {
    "nombre": "Guadalupe Fernández",
    "email": "guada@charlysway.com"
  },
  "cliente": {
    "nombre": "Beatriz Romero Marín",
    "dniCif": "02250504T",
    "direccion": "Calle Madrid 105, 3ºC",
    "codigoPostal": "28902",
    "localidad": "Getafe",
    "pais": "España"
  },
  "moneda": "EUR",
  "total": 6840,
  "lineas": [
    {
      "producto": "Charly's Way Pro - Accelerator Program - Curso Intensivo",
      "cantidad": 3,
      "precioUnitario": 1680,
      "subtotal": 5040
    },
    {
      "producto": "Charly's Way Essential",
      "cantidad": 2,
      "precioUnitario": 900,
      "subtotal": 1800
    }
  ],
  "notas": "Pago en dos plazos",
  "nombreArchivo": "proforma-02250504T-20260714.pdf",
  "pdfBase64": "JVBERi0xLjcKJc..."
}
```

> El campo `pdfBase64` en un caso real es mucho más largo (es el PDF entero codificado en
> base64); aquí aparece cortado solo para que el ejemplo sea legible. No hace falta pegar el
> base64 completo para que Make aprenda la estructura, con que el campo exista como texto es
> suficiente.

### Tabla de campos del payload

| Campo | Tipo | Para qué sirve |
|---|---|---|
| `numeroProforma` | texto | Identificador de la proforma. Se genera como `DNI/CIF-AAAAMMDD` (p. ej. `02250504T-20260714`). Único por cliente y día. |
| `fecha` | texto (`AAAA-MM-DD`) | Fecha de emisión de la proforma. |
| `consultor.nombre` | texto | Nombre completo de la persona de Charly's Way que crea la proforma. |
| `consultor.email` | texto (email) | Email del consultor. Es el destinatario del módulo 3 (Email). |
| `cliente.nombre` | texto | Nombre del alumno o de la empresa que recibe la proforma. |
| `cliente.dniCif` | texto | DNI o CIF del cliente. Se usa también para construir `numeroProforma`. |
| `cliente.direccion` | texto | Dirección postal del cliente. |
| `cliente.codigoPostal` | texto | Código postal del cliente. |
| `cliente.localidad` | texto | Localidad/ciudad del cliente. |
| `cliente.pais` | texto | País del cliente. |
| `moneda` | texto (uno de `EUR`, `USD`, `GBP`, `AED`) | Divisa en la que se ha cotizado la proforma. |
| `total` | número | Importe total de la proforma (suma de los subtotales de todas las líneas), redondeado a 2 decimales. |
| `lineas` | array de objetos | Una entrada por cada programa o pack incluido en la proforma. |
| `lineas[].producto` | texto | Nombre comercial del programa o pack (ya resuelto, tal y como aparece en el PDF). |
| `lineas[].cantidad` | número entero | Unidades contratadas de ese producto. |
| `lineas[].precioUnitario` | número | Precio por unidad, en la divisa de `moneda`. |
| `lineas[].subtotal` | número | `cantidad × precioUnitario`, redondeado a 2 decimales. |
| `notas` | texto | Notas libres añadidas por el consultor (puede venir vacío `""`). |
| `nombreArchivo` | texto | Nombre de fichero sugerido para el PDF, p. ej. `proforma-02250504T-20260714.pdf`. Úsalo como nombre del fichero en Google Drive (módulo 2). |
| `pdfBase64` | texto (base64) | El PDF de la proforma completo, codificado en base64. Hay que decodificarlo con la función `base64Decode()` de Make antes de subirlo o adjuntarlo. |

## Módulo 2 — Google Drive > Upload a file

1. Añade el módulo **Google Drive > Upload a file** a continuación del webhook.
2. Conecta la cuenta de Google Drive de Charly's Way si no está conectada ya.
3. **Carpeta destino**: selecciona la carpeta donde se deben guardar las proformas (la
   carpeta de proformas ya existente en el Drive de la organización).
4. **Nombre del archivo**: escribe `{{1.nombreArchivo}}` (el `1` hace referencia al módulo 1,
   el webhook).
5. **Datos del archivo / Contenido**: escribe `{{base64Decode(1.pdfBase64)}}`. Esta función
   decodifica el base64 recibido y reconstruye el PDF binario antes de subirlo.

## Módulo 3 — Email > Send an email

1. Añade el módulo **Email > Send an email** (o **Gmail > Send an email** si se prefiere
   enviar desde una cuenta de Gmail concreta) a continuación del módulo de Google Drive.
2. **Para**: `{{1.consultor.email}}`.
3. **Asunto**: `Proforma {{1.numeroProforma}} — {{1.cliente.nombre}}`.
4. **Adjunto**: selecciona el fichero devuelto por el módulo 2 (Google Drive > Upload a
   file) como adjunto del email, de forma que el consultor reciba el PDF ya subido a Drive.
5. En el cuerpo del email puedes usar el resto de campos de la tabla anterior si se quiere
   personalizar el mensaje (por ejemplo, mencionar `{{1.cliente.nombre}}`, `{{1.total}}` y
   `{{1.moneda}}`).

## Activar el escenario

Una vez configurados los tres módulos, guarda el escenario y actívalo ("ON" en la esquina
superior). A partir de ese momento, cada proforma enviada desde el formulario disparará el
webhook, subirá el PDF a Drive y enviará el email automáticamente.
