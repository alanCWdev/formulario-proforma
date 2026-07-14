import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Font } from '@react-pdf/renderer'

// @react-pdf/font (usado internamente por @react-pdf/renderer) declara `src`
// como `string` y en tiempo de ejecución solo reconoce rutas/URLs/data-URLs:
// un Buffer crudo como `src` compila mal (ts(2322)) y además revienta al
// renderizar ("dataUrl.substring is not a function"), verificado en local.
// Por eso convertimos el contenido a un data URL en base64: sigue
// leyéndose del disco vía `fileURLToPath` + `import.meta.url` (patrón que
// Vite/el adapter de Vercel rastrean para incluir el fichero en el bundle),
// pero lo que se registra es un `string`, tal como exige el tipo y acepta
// el runtime.
const leer = (nombre: string) => {
  const buffer = readFileSync(fileURLToPath(new URL(`./fuentes/${nombre}`, import.meta.url)))
  return `data:font/ttf;base64,${buffer.toString('base64')}`
}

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
