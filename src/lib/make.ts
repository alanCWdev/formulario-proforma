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

// Make espera siempre un archivo (nombre + contenido) en el payload. Si alguno de
// los dos llega vacío, el escenario de Make se rompe al intentar procesar el PDF,
// así que abortamos aquí antes de enviar nada.
export function payloadTieneArchivo(payload: PayloadMake): boolean {
  return payload.nombreArchivo.trim() !== '' && payload.pdfBase64.trim() !== ''
}

export async function enviarAMake(payload: PayloadMake, webhookUrl: string): Promise<void> {
  if (!payloadTieneArchivo(payload)) {
    throw new Error('No se envía a Make: falta el nombre del archivo o el contenido del PDF.')
  }

  const respuesta = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!respuesta.ok) {
    throw new Error(`Make devolvió ${respuesta.status}: ${await respuesta.text()}`)
  }
}
