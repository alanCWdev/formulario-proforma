import { Font } from '@react-pdf/renderer'
// El sufijo `?inline` hace que Vite incruste el .ttf como data-URI en tiempo de
// build, así que la fuente viaja dentro del chunk de la función serverless.
// Leerlos con `readFileSync(new URL(..., import.meta.url))` NO funciona: Vite no
// emite el binario y la ruta no existe dentro del bundle de producción.
// `Font.register` acepta data-URI como `src`.
import AntonioBold from './fuentes/Antonio-Bold.ttf?inline'
import LatoBold from './fuentes/Lato-Bold.ttf?inline'
import LatoRegular from './fuentes/Lato-Regular.ttf?inline'

let registradas = false

export function registrarFuentes(): void {
  if (registradas) return

  Font.register({
    family: 'Lato',
    fonts: [
      { src: LatoRegular, fontWeight: 400 },
      { src: LatoBold, fontWeight: 700 },
    ],
  })
  Font.register({
    family: 'Antonio',
    fonts: [{ src: AntonioBold, fontWeight: 700 }],
  })

  // react-pdf parte las palabras por sílabas ("Guadar-rama", "INTERNA-CIONAL"),
  // lo que queda mal en un documento comercial. Devolver la palabra entera
  // desactiva el guionado automático.
  Font.registerHyphenationCallback((palabra) => [palabra])

  registradas = true
}
