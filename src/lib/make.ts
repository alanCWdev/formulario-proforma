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

export async function enviarAMake(payload: PayloadMake, webhookUrl: string): Promise<void> {
  const respuesta = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!respuesta.ok) {
    throw new Error(`Make devolvió ${respuesta.status}: ${await respuesta.text()}`)
  }
}
