import { fileURLToPath } from 'node:url'
import { Font } from '@react-pdf/renderer'

const ruta = (nombre: string) =>
  fileURLToPath(new URL(`./fuentes/${nombre}`, import.meta.url))

let registradas = false

export function registrarFuentes(): void {
  if (registradas) return

  Font.register({
    family: 'Lato',
    fonts: [
      { src: ruta('Lato-Regular.ttf'), fontWeight: 400 },
      { src: ruta('Lato-Bold.ttf'), fontWeight: 700 },
    ],
  })
  Font.register({
    family: 'Antonio',
    fonts: [{ src: ruta('Antonio-Bold.ttf'), fontWeight: 700 }],
  })

  registradas = true
}
