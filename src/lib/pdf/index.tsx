import { renderToBuffer } from '@react-pdf/renderer'
import type { DatosProforma } from '@/lib/proforma'
import { DocumentoProforma } from './documento'
import { registrarFuentes } from './fuentes'

export async function generarPdf(datos: DatosProforma, fecha: Date): Promise<Uint8Array> {
  registrarFuentes()
  return renderToBuffer(<DocumentoProforma datos={datos} fecha={fecha} />)
}
