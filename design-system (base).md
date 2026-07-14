# Design System — Charly's Way Campus

> Fuente única de verdad de los tokens visuales actuales.
> Extraído de [src/app/globals.css](src/app/globals.css) y [src/app/layout.tsx](src/app/layout.tsx).
> Cualquier nueva interfaz debe usar estos tokens. No inventar colores, fuentes ni tamaños fuera de esta lista — si falta un token, se añade aquí primero y luego se usa.

---

## 1. Paleta

Definida en `@theme` de [src/app/globals.css:3-36](src/app/globals.css#L3-L36). Disponible como variables CSS (`var(--color-cw-...)`) y como utilidades de Tailwind (`bg-cw-blue`, `text-cw-orange`, etc.).

### 1.1 Marca

| Variable | Hex | Uso típico |
|---|---|---|
| `--color-cw-blue` | `#0B89B0` | Color primario de marca. Enlaces, foco, progreso, acento del tutor |
| `--color-cw-blue-700` | `#086A8A` | Hover/pressed del azul. Texto sobre fondo azul claro |
| `--color-cw-blue-100` | `#C6E5EE` | Borde/línea suave azul, dashline vertical |
| `--color-cw-blue-50` | `#E6F4F9` | Fondo de chip/badge azul, fondo activo de nav |
| `--color-cw-orange` | `#F47149` | CTA principal. Acento del alumno. Focus ring |
| `--color-cw-orange-600` | `#E25D33` | Hover del naranja. Texto naranja oscuro |
| `--color-cw-orange-100` | `#FDDACB` | Borde suave naranja |
| `--color-cw-orange-50` | `#FEEDE6` | Fondo de badge naranja, lección actual, halo |
| `--color-cw-dark` | `#243156` | Color de texto principal |
| `--color-cw-dark-2` | `#3A4570` | Texto secundario un nivel más claro |
| `--color-cw-deep` | `#105063` | Variante azul oscuro reservada |

### 1.2 Neutros

| Variable | Hex | Uso típico |
|---|---|---|
| `--color-cw-bg` | `#FFFFFF` | Fondo base de página y tarjetas |
| `--color-cw-bg-soft` | `#F7F4EE` | Fondo crema suave (hover de filas, input deshabilitado) |
| `--color-cw-bg-cream` | `#FBF7F0` | Fondo crema más claro |
| `--color-cw-line` | `#E5DED1` | Borde por defecto de cards, inputs y rows |
| `--color-cw-line-2` | `#EFEAE0` | Borde/separador alternativo, fondo de progress bar |
| `--color-cw-muted` | `#595959` | Texto silenciado / hints. Oscurecido desde `#6B6B6B` (#228) para cumplir WCAG AA también sobre fondo crema `#F7F4EE` (6.37:1) y en texto pequeño |

### 1.3 Semántica

| Variable | Hex | Uso |
|---|---|---|
| `--color-cw-success` | `#2D8A5F` | Confirmación, "completado" |
| `--color-cw-success-50` | `#E5F4ED` | Fondo de chip de éxito |
| `--color-cw-warning` | `#C46A1B` | Advertencia / pendiente |
| `--color-cw-warning-50` | `#FBEFD9` | Fondo de chip de advertencia |

### 1.4 Estados de feedback (colores derivados, no tokenizados aún)

Definidos como literales dentro de `.cw-fb-badge` ([src/app/globals.css:218-227](src/app/globals.css#L218-L227)):

| Estado | Fondo | Texto |
|---|---|---|
| pending | `#FBEFD9` (warning-50) | `#8C5414` |
| in_review | `#E6F4F9` (blue-50) | `#086A8A` (blue-700) |
| responded | `#FEEDE6` (orange-50) | `#E25D33` (orange-600) |
| closed | `#ECECE5` | `#555` |

### 1.5 Color de error (literal, no tokenizado)

Inputs en error y mensajes de error usan `#C53A1F` para borde y `#8B2814` para texto sobre fondo `#FCE6E1`. Aparece en [globals.css:284](src/app/globals.css#L284), [login-form.tsx](src/features/auth/components/login-form.tsx) y [register-form.tsx](src/features/auth/components/register-form.tsx).

> **Pendiente de tokenizar:** color de error (rojo) y color del estado closed (gris). Hoy se repiten como literales.

---

## 2. Tipografía

### 2.1 Familias

| Token | Familia | Uso |
|---|---|---|
| `--font-display` | **Antonio** (con fallbacks Bebas Neue, Oswald, system-ui) | Títulos, números destacados, etiquetas tipo "sticker" |
| `--font-sans` | **Lato** (con fallbacks Helvetica Neue, system-ui) | Cuerpo de texto, UI general |

Cargadas vía `next/font/google` en [src/app/layout.tsx:5-17](src/app/layout.tsx#L5-L17). Aplicación global: `body { font-family: var(--font-sans) }` y `h1..h4 { font-family: var(--font-display) }`.

**Pesos disponibles:**
- Lato: `400`, `700`, `900`
- Antonio: `400`, `500`, `600`, `700`

### 2.2 Tamaños tokenizados (los que están definidos en globals.css)

| Elemento | Tamaño | Familia | Peso | Line-height | Origen |
|---|---|---|---|---|---|
| `body` | **18px** | Lato | 400 | 1.5 | [globals.css:50-55](src/app/globals.css#L50-L55) |
| `h1, h2, h3, h4` | (sin tamaño base — heredan o se asignan en componente) | Antonio | 600 | 1.1 | [globals.css:57-63](src/app/globals.css#L57-L63) |
| `.cw-section-h h2` | **22px** | Antonio | 600 | 1.1 | [globals.css:259](src/app/globals.css#L259) |
| `.cw-btn` | **16px** | Lato | 700 | — | [globals.css:105](src/app/globals.css#L105) |
| `.cw-nav-item` | **16px** | Lato | 600 | — | [globals.css:176](src/app/globals.css#L176) |
| `.cw-input` | **18px** | Lato | 500 | — | [globals.css:279](src/app/globals.css#L279) |
| `.cw-input-group label` | **16px** | Lato | 700 | — | [globals.css:287](src/app/globals.css#L287) |
| `.cw-input-group .hint` | **16px** | Lato | 400 | — | [globals.css:288](src/app/globals.css#L288) — subido desde 14px (#228) |
| `.cw-sticker` | **13px** | Lato | 700, uppercase, letter-spacing 0.02em | — | [globals.css:144](src/app/globals.css#L144) |
| `.cw-fb-badge` | **12px** | Lato | 700, letter-spacing 0.02em | — | [globals.css:221](src/app/globals.css#L221) |

> **Importante:** los `h1`, `h2`, `h3`, `h4` no tienen un tamaño base definido en `globals.css`. En la práctica, cada pantalla los dimensiona ad-hoc con utilidades de Tailwind o valores arbitrarios. Sección 2.3 documenta los tamaños que aparecen actualmente en la UI.

### 2.3 Tamaños observados en componentes (Tailwind y arbitrarios)

Estos no son tokens, son los tamaños que el código está usando hoy. Sirven para que el diseñador vea la jerarquía real y proponga una escala canónica.

#### Display (Antonio)

| Tamaño | Aparece en | Rol observado |
|---|---|---|
| **48px** (`text-5xl`) | [campus/courses/[courseId]/page.tsx:95](src/app/campus/courses/[courseId]/page.tsx#L95) | Número porcentaje completado |
| **44px** (`text-[44px]`) | [login-shell.tsx:47](src/features/auth/components/login-shell.tsx#L47) | H1 hero login |
| **42px** (`text-[42px]`) | [campus/account/page.tsx:87](src/app/campus/account/page.tsx#L87) | Inicial avatar grande |
| **36px** (`text-[36px]`) | [login-form.tsx:16](src/features/auth/components/login-form.tsx#L16), [register-form.tsx:19](src/features/auth/components/register-form.tsx#L19) | H1 de formulario |
| **30px** (`text-3xl`) | [account/page.tsx:92](src/app/campus/account/page.tsx#L92), [manager/page.tsx:27](src/app/manager/page.tsx#L27) | H2 sección principal |
| **30px md / 36px** (`text-3xl md:text-4xl`) | [courses/[courseId]/page.tsx:85](src/app/campus/courses/[courseId]/page.tsx#L85) | Título de curso |
| **28px** (`text-[28px]`) | [feedback/page.tsx:150](src/app/campus/feedback/page.tsx#L150) | Número de stat |
| **24px md / 30px** (`text-2xl md:text-3xl`) | [lessons/[lessonId]/page.tsx:87](src/app/campus/lessons/[lessonId]/page.tsx#L87) | Título de lección |
| **24px** (`text-2xl`) | varias `font-display text-2xl` (campus/page, messages, feedback, page de tutor) | H3 de card / sección |
| **22px** (`text-[22px]`) | [feedback/[submissionId]/page.tsx:137](src/app/campus/feedback/[submissionId]/page.tsx#L137), [courses/[courseId]/page.tsx:109](src/app/campus/courses/[courseId]/page.tsx#L109), [lessons/[lessonId]/page.tsx:166](src/app/campus/lessons/[lessonId]/page.tsx#L166) | H3 dentro de card |
| **20px** (`text-[20px]`) | [tutor/feedback/[submissionId]/page.tsx:164](src/app/tutor/feedback/[submissionId]/page.tsx#L164), [lessons/[lessonId]/page.tsx:112](src/app/campus/lessons/[lessonId]/page.tsx#L112) | H4 / título de bloque |
| **19px** (`text-[19px]`) | [feedback/page.tsx:183](src/app/campus/feedback/page.tsx#L183) | Título de fila de feedback |

#### Body (Lato)

| Tamaño | Aparece en | Rol observado |
|---|---|---|
| **19px** (`text-[19px]`) | [login-shell.tsx:50](src/features/auth/components/login-shell.tsx#L50) | Subtítulo hero |
| **18px** | `body` por defecto, [login-form.tsx:19](src/features/auth/components/login-form.tsx#L19), [register-form.tsx:22](src/features/auth/components/register-form.tsx#L22) | Cuerpo y subtítulo de formulario |
| **17px** (`text-[17px]`) | [courses/[courseId]/page.tsx:89](src/app/campus/courses/[courseId]/page.tsx#L89), [account/page.tsx:58](src/app/campus/account/page.tsx#L58), varios títulos de fila | Texto descriptivo / título de fila |
| **16px** (`text-base`) | uso esporádico en mensajes inline | Cuerpo estándar |
| **15px** (`text-[15px]`) | [campus/page.tsx:97](src/app/campus/page.tsx#L97), [account/page.tsx:143](src/app/campus/account/page.tsx#L143), [lessons/[lessonId]/page.tsx:115](src/app/campus/lessons/[lessonId]/page.tsx#L115), [login-form.tsx:33](src/features/auth/components/login-form.tsx#L33) | Texto secundario / hint largo |
| **14px** (`text-sm`) | extendido — ver auditoría §6 | Texto silenciado, labels secundarios |
| **13px** (`text-[13px]`) | [campus/page.tsx:91](src/app/campus/page.tsx#L91), [feedback/page.tsx:153](src/app/campus/feedback/page.tsx#L153), [account/page.tsx:65](src/app/campus/account/page.tsx#L65) | Eyebrow uppercase + tracking |
| **12px** (`text-xs`, `text-[12px]`) | múltiples — badges, timestamps | Badges, metadatos |
| **11px** (`text-[11px]`) | [brand-logo.tsx:23](src/features/auth/components/brand-logo.tsx#L23) | Sub-tagline en logo |
| **10px** (`text-[10px]`) | [tutor/page.tsx:152](src/app/tutor/page.tsx#L152) | Mini chip de alerta +48h |
| **9px** (`text-[9px]`) | [lessons/[lessonId]/page.tsx:172](src/app/campus/lessons/[lessonId]/page.tsx#L172) | Etiqueta dentro de icono PDF |

> **Recomendación al diseñador:** consolidar esta heterogeneidad en una escala oficial (p. ej. `display/xl 44 · l 36 · m 28 · s 22`, `body/xl 19 · l 18 · m 16 · s 14`) con tokens nombrados. Hoy hay valores arbitrarios casi por componente.

---

## 3. Espaciados

Hoy **no hay tokens explícitos de espaciado** en `@theme`. Todo el espaciado se aplica con la escala estándar de Tailwind (`gap-2`, `p-4`, `mt-6`, etc.) o valores arbitrarios.

Únicas dimensiones de tap/altura tokenizadas indirectamente como reglas de componente:

| Regla | Valor | Origen |
|---|---|---|
| Altura mínima de botón | **48px** | `.cw-btn { min-height: 48px }` ([globals.css:101](src/app/globals.css#L101)) |
| Altura mínima de item de nav | **48px** | `.cw-nav-item` ([globals.css:177](src/app/globals.css#L177)) |
| Altura mínima de fila de lección | **56px** | `.cw-lesson-row` ([globals.css:206](src/app/globals.css#L206)) |
| Altura mínima de input | **56px** | `.cw-input` ([globals.css:277](src/app/globals.css#L277)) |
| Padding interior de card | **24px** | `.cw-card` ([globals.css:133](src/app/globals.css#L133)) |
| Padding interior de empty state | **56px 32px** | `.cw-empty` ([globals.css:265](src/app/globals.css#L265)) |
| Botón de grabar (recorder big) | **132×132** + borde 6px + halo 3px | `.cw-record-big` ([globals.css:185-191](src/app/globals.css#L185-L191)) |

**Tap target mínimo (regla CLAUDE.md):** 44px. Todos los componentes interactivos tokenizados cumplen ≥48px.

> **Pendiente de tokenizar:** no hay variables de espaciado (`--space-1`, etc.). Si el diseñador propone una escala (4, 8, 12, 16, 24, 32, 48, 64), se añade aquí.

---

## 4. Bordes y radios

| Token / regla | Valor | Origen |
|---|---|---|
| `--cw-radius` | **12px** | [globals.css:40](src/app/globals.css#L40) — radio base, no usado directamente todavía |
| `--cw-radius-lg` | **16px** | [globals.css:41](src/app/globals.css#L41) — radio grande, no referenciado |
| Botón (`.cw-btn`) | **10px** | [globals.css:103](src/app/globals.css#L103) |
| Card (`.cw-card`) | **16px** | [globals.css:132](src/app/globals.css#L132) |
| Item de nav | **10px** | [globals.css:173](src/app/globals.css#L173) |
| Fila de lección | **10px** | [globals.css:205](src/app/globals.css#L205) |
| Fila de feedback | **14px** | [globals.css:238](src/app/globals.css#L238) |
| Input | **10px** | [globals.css:277](src/app/globals.css#L277) |
| Empty state | **16px** | [globals.css:264](src/app/globals.css#L264) |
| Píldoras (badges, sticker, progress) | **999px** (totalmente redondo) | varios |
| Focus ring | **4px** | [globals.css:96](src/app/globals.css#L96) |
| Borde por defecto | **1px** sólido `#E5DED1` | varios |
| Borde de input | **2px** sólido `#E5DED1` (focus → `#0B89B0`) | [globals.css:278](src/app/globals.css#L278) |
| Borde de botón ghost | **2px** sólido `#E5DED1` | [globals.css:125](src/app/globals.css#L125) |

> **Inconsistencia detectada:** las variables `--cw-radius` (12) y `--cw-radius-lg` (16) están definidas pero nadie las consume. Los componentes usan literales: 10, 14, 16. Recomendable adoptar la variable o tokenizar `--cw-radius-sm: 10px` / `--cw-radius-md: 14px` / `--cw-radius-lg: 16px`.

---

## 5. Componentes utilitarios actuales

Definidos como clases `.cw-*` en `globals.css`. Son la primera referencia visual del producto y deberían consumirse antes de inventar variantes nuevas.

| Clase | Para qué |
|---|---|
| `.cw-btn` + `.cw-btn-primary` / `.cw-btn-secondary` / `.cw-btn-ghost` | Botones (naranja CTA, azul secundario, fantasma con borde) |
| `.cw-card` | Card blanca con borde line y radio 16 |
| `.cw-sticker` | Etiqueta tipo pegatina rotada -2°, uppercase |
| `.cw-progress` + `> span` | Barra de progreso azul sobre fondo line-2 |
| `.cw-nav-item` (+ `.is-active`) | Item de menú lateral |
| `.cw-record-big` | Botón circular naranja gigante para grabar audio |
| `.cw-lesson-row` (+ `.is-current`) | Fila de lección dentro de un módulo |
| `.cw-fb-badge` (+ `.is-pending` / `.is-review` / `.is-responded` / `.is-closed`) | Píldora de estado de feedback |
| `.cw-fb-row` (+ `.is-new`) | Fila de ticket de feedback |
| `.cw-audio-waves` | Contenedor de barras de onda azul |
| `.cw-section-h` | Cabecera de sección con dashline al lado |
| `.cw-empty` + `.cw-empty-icon` | Estado vacío centrado |
| `.cw-input` + `.cw-input-group` (+ `label`, `.hint`) | Input + label + hint con error en `.is-error` |
| `.cw-dashline` / `.cw-dashline-orange` / `.cw-dashline-vert` | Línea discontinua de marca, horizontal y vertical |
| `.cw-rich-text` | Estilos para HTML renderizado (descripciones de lección) |
| `.cw-wave-bar` + `@keyframes cwWave` | Barra animada para indicar grabación activa |

---

## 6. Auditoría de texto bajo 16px

CLAUDE.md fija una regla de público objetivo (50-70 años): **mínimo 16px en mobile, 18px en desktop**. Listado de los lugares donde el código actual baja de 16px. El diseñador decidirá cuáles son aceptables (etiquetas/badges/tracking-uppercase pequeño suele ser tolerable) y cuáles hay que subir.

### 6.1 Definidos en globals.css (componentes utilitarios)

| Tamaño | Componente | Línea |
|---|---|---|
| ~~14px~~ → **16px** | `.cw-input-group .hint` | [globals.css:288](src/app/globals.css#L288) — corregido (#228) |
| 13px | `.cw-sticker` | [globals.css:144](src/app/globals.css#L144) — decorativo (uppercase + tracking), se mantiene |
| 12px | `.cw-fb-badge` | [globals.css:221](src/app/globals.css#L221) — decorativo (píldora de estado), se mantiene |

### 6.2 Definidos por componente — texto principal/secundario (≥ 14px)

Tailwind: `text-sm` = 14px. Lista no exhaustiva, son los usos representativos. La búsqueda completa devuelve ~70 ocurrencias de `text-sm` y `text-xs` en `src/`.

| Tamaño | Archivo:línea | Contexto |
|---|---|---|
| 15px | [campus/page.tsx:97](src/app/campus/page.tsx#L97) | Bajada de tarjeta de curso |
| 15px | [account/page.tsx:143](src/app/campus/account/page.tsx#L143) | Texto descriptivo de notificaciones |
| 15px | [lessons/[lessonId]/page.tsx:115,145](src/app/campus/lessons/[lessonId]/page.tsx#L115) | Subtexto de cabecera de lección |
| 15px | [login-form.tsx:33,87,90](src/features/auth/components/login-form.tsx#L33) | Texto explicativo de login |
| 15px | [register-form.tsx:89](src/features/auth/components/register-form.tsx#L89) | Texto auxiliar de registro |
| 14px | [feedback/[submissionId]/page.tsx:83,107,113,...](src/app/campus/feedback/[submissionId]/page.tsx#L83) | "Volver", "Tu grabación", hint de duración |
| 14px | [feedback/page.tsx:186](src/app/campus/feedback/page.tsx#L186) | Metadatos de fila de feedback |
| 14px | [courses/[courseId]/page.tsx:98,110](src/app/campus/courses/[courseId]/page.tsx#L98) | "completado", contador de lecciones |
| 14px | [lessons/[lessonId]/page.tsx:74,129,180](src/app/campus/lessons/[lessonId]/page.tsx#L74) | Volver, indicador de descarga, texto de lección |
| 14px | [account/page.tsx:61,95,104,147,182](src/app/campus/account/page.tsx#L61) | Datos personales y subtítulos |
| 14px | [admin/page.tsx:50](src/app/admin/page.tsx#L50) | Cabecera de stat |
| 14px | [tutor/page.tsx:105,143,158](src/app/tutor/page.tsx#L105) | Tabs de filtros, avatar text, subtítulo de fila |
| 14px | [tutor/feedback/[submissionId]/page.tsx:117,148,156,171](src/app/tutor/feedback/[submissionId]/page.tsx#L117) | Subtítulos y descripciones del ticket |
| 14px | [tutor/messages/[conversationId]/page.tsx:31](src/app/tutor/messages/[conversationId]/page.tsx#L31) | "Volver" |
| 14px | [admin/components/header.tsx:17](src/features/admin/components/header.tsx#L17) | Nombre de usuario en header admin |
| 14px | [admin/components/sidebar.tsx:56](src/features/admin/components/sidebar.tsx#L56) | Items de sidebar de admin |
| 14px | [admin/components/user-row.tsx:69,102](src/features/admin/components/user-row.tsx#L69) | Email del usuario, botón secundario |
| 14px | [tutor/components/header.tsx:19,22](src/features/tutor/components/header.tsx#L19) | Nombre de tutor, avatar text |
| 14px | [tutor/components/sidebar-nav.tsx:78](src/features/tutor/components/sidebar-nav.tsx#L78) | Items de sidebar de tutor |
| 14px | [tutor/components/tutor-response-recorder.tsx:150,156](src/features/tutor/components/tutor-response-recorder.tsx#L150) | Subtítulo del recorder, mensaje de error |
| 14px | [campus/components/lesson-view.tsx:94,99,114](src/features/campus/components/lesson-view.tsx#L94) | Estado de lección, texto auxiliar |
| 14px | [campus/components/course-card.tsx:68,74](src/features/campus/components/course-card.tsx#L68) | Chip de progreso, label de progreso |
| 14px | [campus/components/lesson-recorder.tsx:205,226](src/features/campus/components/lesson-recorder.tsx#L205) | Subtexto del recorder, mensaje de error |
| 14px | [auth/components/login-shell.tsx:80](src/features/auth/components/login-shell.tsx#L80) | Footer del shell de login |
| 14px | [auth/components/logout-button.tsx:9](src/features/auth/components/logout-button.tsx#L9) | Texto del botón de logout |

### 6.3 Definidos por componente — chips, badges, eyebrows (< 14px)

| Tamaño | Archivo:línea | Contexto |
|---|---|---|
| 13px | [campus/page.tsx:91](src/app/campus/page.tsx#L91) | Eyebrow azul uppercase |
| 13px | [feedback/page.tsx:153](src/app/campus/feedback/page.tsx#L153) | Etiqueta debajo del número de stat |
| 13px | [feedback/[submissionId]/page.tsx:164](src/app/campus/feedback/[submissionId]/page.tsx#L164) | Timestamp |
| 13px | [account/page.tsx:65](src/app/campus/account/page.tsx#L65) | Etiqueta lateral en data row |
| 12px | [campus/messages/page.tsx:99](src/app/campus/messages/page.tsx#L99), [tutor/messages/page.tsx:79](src/app/tutor/messages/page.tsx#L79) | Timestamp en lista de mensajes |
| 12px | [campus/feedback/page.tsx:178](src/app/campus/feedback/page.tsx#L178), [campus/feedback/[submissionId]/page.tsx:92,107,115,173,187](src/app/campus/feedback/[submissionId]/page.tsx#L92) | Eyebrows y badges "NUEVO" |
| 12px | [tutor/feedback/[submissionId]/page.tsx:111,121,141,176](src/app/tutor/feedback/[submissionId]/page.tsx#L111) | Eyebrows, badge de retraso |
| 12px | [campus/components/lesson-recorder.tsx:214](src/features/campus/components/lesson-recorder.tsx#L214) | Chip de duración máxima |
| 12px | [campus/components/sidebar-nav.tsx:99](src/features/campus/components/sidebar-nav.tsx#L99), [tutor/components/sidebar-nav.tsx:66](src/features/tutor/components/sidebar-nav.tsx#L66) | Badge contador en nav |
| 12px | [admin/components/header.tsx:18](src/features/admin/components/header.tsx#L18), [tutor/components/header.tsx:20](src/features/tutor/components/header.tsx#L20) | Etiqueta de rol "Admin"/"Tutor" |
| 12px | [admin/components/stat-card.tsx:27](src/features/admin/components/stat-card.tsx#L27) | Cabecera de stat |
| 12px | [admin/components/user-row.tsx:124](src/features/admin/components/user-row.tsx#L124) | Mensaje de error de fila |
| 12px | [tutor/components/tutor-response-recorder.tsx:182](src/features/tutor/components/tutor-response-recorder.tsx#L182) | Marcador de progreso |
| 11px | [auth/components/brand-logo.tsx:23](src/features/auth/components/brand-logo.tsx#L23) | Sub-tagline del logo |
| 10px | [tutor/page.tsx:152](src/app/tutor/page.tsx#L152) | Chip "+48h" rojo |
| 9px  | [campus/lessons/[lessonId]/page.tsx:172](src/app/campus/lessons/[lessonId]/page.tsx#L172) | Etiqueta "PDF" sobreimpuesta |

### 6.4 Resumen para el diseñador

- **Texto principal cumple la regla.** Body por defecto = 18px, inputs 18px, nav 16px, botones 16px.
- **Texto secundario está casi siempre en 14-15px.** Es el grupo más grande y el más cuestionable según la regla "16px mínimo".
- **Chips, badges, timestamps, eyebrows están en 11-13px.** Funcionalmente decorativos; suelen ir en mayúsculas con tracking.
- **Hay dos casos extremos en 9-10px** (etiqueta PDF dentro de un icono, chip "+48h"). Probablemente reemplazables por icono o por agrandar.

---

## 7. Otros tokens de comportamiento

| Detalle | Valor | Origen |
|---|---|---|
| `color-scheme` | `light` (no hay modo oscuro) | [globals.css:39](src/app/globals.css#L39) |
| Color de texto base de página | `#243156` (cw-dark) | [globals.css:46](src/app/globals.css#L46) |
| Foco accesible | outline 3px naranja `#F47149`, offset 2px, radius 4px | [globals.css:93-97](src/app/globals.css#L93-L97) |
| Transiciones | `0.15s` para color/borde/sombra; `0.08s` para press; `0.3s` para progress | varias |
| Sombra de botón primario | `0 2px 0 rgba(0,0,0,0.04)` | [globals.css:119](src/app/globals.css#L119) |
| Halo del recorder | `0 0 0 3px #F47149, 0 8px 24px rgba(244,113,73,0.35)` | [globals.css:191](src/app/globals.css#L191) |

---

## 8. Reglas de uso para futuras interfaces

1. **Color → siempre desde la paleta** (`bg-cw-blue`, `text-cw-dark`, `border-cw-line`...). No introducir hex nuevos sin añadirlos a `@theme`.
2. **Tipografía → solo Antonio (display) y Lato (body).** Pesos disponibles: 400/500/600/700 (Antonio) y 400/700/900 (Lato). No mezclar otras familias.
3. **Tamaños → priorizar la escala observada en §2.3.** Si un tamaño no existe en la lista, plantear si vale la pena reusar uno cercano antes de añadir un literal nuevo.
4. **Componentes → usar primero las clases `.cw-*`** (§5). Solo extender con utilidades de Tailwind cuando lo `.cw-*` no cubra el caso.
5. **Tap target mínimo 48px** (CTAs y filas interactivas).
6. **Texto principal ≥ 16px.** Texto secundario nunca debajo de 14px sin justificación (chip, eyebrow, etc.).
7. **Fondo siempre claro.** Nada de modos oscuros, glassmorphism oscuro ni gradientes complejos (regla CLAUDE.md).
8. **Iconos siempre acompañados de texto** (regla CLAUDE.md).
9. **Foco visible naranja** — no eliminar `*:focus-visible`.

Cuando el diseñador haga cambios sobre este documento (consolidar escala tipográfica, añadir tokens de espaciado, tokenizar colores de error/closed, renombrar variables, etc.), este `.md` se actualiza primero y a partir de ahí se ajustan `globals.css` y los componentes. Esa es la única ruta válida para evolucionar el sistema visual.
