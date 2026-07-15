import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { MONEDAS } from '@/data/catalogo'
import { DATOS_BANCARIOS } from '@/data/catalogo-servidor'
import {
  calcularSubtotal,
  calcularTotal,
  numeroProforma,
  resolverProducto,
  type DatosProforma,
} from '@/lib/proforma'
// El sufijo `?inline` hace que Vite incruste el PNG como data-URI en tiempo de
// build, así que el logo viaja dentro del chunk de la función serverless.
// `<Image src>` de react-pdf acepta data-URI.
import LOGO from './assets/logo.png?inline'

const AZUL = '#0B89B0'
const TEXTO = '#1F5670'
const NAVY = '#243156'
const GRIS_CABECERA = '#EFEFEF'
const GRIS_DESCRIPCION = '#F5F5F5'

const EMPRESA = [
  'Institute of Language Skills FZ-LLC',
  'TRN: 104266404300003',
  '52000282',
  'Compass Building, SFFO0754',
  'Ras Al Khaimah',
  'United Arab Emirates',
]

const formatoImporte = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const importe = (valor: number, simbolo: string) => `${formatoImporte.format(valor)} ${simbolo}`

function formatearFecha(fecha: Date): string {
  const año = fecha.getUTCFullYear()
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getUTCDate()).padStart(2, '0')
  return `${año}-${mes}-${dia}`
}

const estilos = StyleSheet.create({
  pagina: {
    fontFamily: 'Lato',
    color: TEXTO,
    paddingTop: 35,
    paddingBottom: 45,
    paddingHorizontal: 70,
  },
  // El logo sobresale un poco por la izquierda del bloque de contenido,
  // igual que en la proforma original.
  logo: { width: 97, height: 46, marginLeft: -15 },
  fecha: { marginTop: 6, fontSize: 10.5, textAlign: 'right' },
  fechaEtiqueta: { fontWeight: 700 },
  regla: { height: 3, backgroundColor: AZUL, borderBottomWidth: 1, borderBottomColor: NAVY },
  // `fontFamily: 'Lato'` se hereda del estilo de la página.
  titulo: {
    fontWeight: 700,
    fontSize: 18,
    textAlign: 'center',
    marginVertical: 12,
  },

  bloques: { flexDirection: 'row', marginTop: 25 },
  bloqueCliente: {
    flex: 1,
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: '#C9D1D6',
  },
  bloqueEmpresa: { flex: 1, paddingLeft: 20, alignItems: 'flex-end' },
  rotulo: { fontSize: 11, fontWeight: 700, marginBottom: 12 },
  lineaCliente: { fontSize: 11, fontWeight: 700, marginBottom: 6 },
  lineaEmpresa: { fontSize: 10.5, textAlign: 'right', marginBottom: 3 },

  tabla: { marginTop: 30 },
  fila: { borderBottomWidth: 1.5, borderBottomColor: NAVY },
  filaCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: GRIS_CABECERA,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  nombreProducto: { fontSize: 9.5, fontWeight: 700, flex: 1, paddingRight: 12 },
  importeLinea: { fontSize: 9.5, fontWeight: 700 },
  descripcion: {
    backgroundColor: GRIS_DESCRIPCION,
    paddingVertical: 10,
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  lineaDescripcion: { fontSize: 9.5, lineHeight: 1.35 },

  barraTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: NAVY,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  rotuloTotal: { fontSize: 9.5, fontWeight: 700, color: '#FFFFFF', letterSpacing: 0.5 },
  importeTotal: {
    fontWeight: 700,
    fontSize: 14,
    color: '#FFFFFF',
    marginLeft: 14,
  },

  notas: { marginTop: 18 },
  rotuloNotas: { fontSize: 11, fontWeight: 700 },
  textoNotas: { fontSize: 10, marginTop: 8, lineHeight: 1.35 },

  datosBancarios: { marginTop: 14 },
  lineaBanco: { fontSize: 11, lineHeight: 1.35 },
  lineaBancoVacia: { fontSize: 11, lineHeight: 1.35, height: 7 },
  huecoPagina2: { height: 68 },
})

function Cabecera({ fecha }: { fecha: Date }) {
  return (
    <View>
      <Image style={estilos.logo} src={LOGO} />
      <Text style={estilos.fecha}>
        <Text style={estilos.fechaEtiqueta}>Fecha: </Text>
        {formatearFecha(fecha)}
      </Text>
    </View>
  )
}

export function DocumentoProforma({ datos, fecha }: { datos: DatosProforma; fecha: Date }) {
  const moneda = MONEDAS.find((m) => m.codigo === datos.moneda)
  if (!moneda) throw new Error(`La moneda "${datos.moneda}" no existe en el catálogo`)

  const numero = numeroProforma(datos.cliente.dniCif, fecha)
  const total = calcularTotal(datos.lineas)

  return (
    <Document title={`Proforma ${numero}`} author="Charly's Way">
      <Page size="A4" style={estilos.pagina}>
        <Cabecera fecha={fecha} />

        <View style={estilos.regla} />
        <Text style={estilos.titulo}>PROFORMA #{numero}</Text>
        <View style={estilos.regla} />

        <View style={estilos.bloques}>
          <View style={estilos.bloqueCliente}>
            <Text style={estilos.rotulo}>CLIENTE:</Text>
            <Text style={estilos.lineaCliente}>{datos.cliente.nombre}</Text>
            <Text style={estilos.lineaCliente}>{datos.cliente.dniCif}</Text>
            <Text style={estilos.lineaCliente}>{datos.cliente.direccion}</Text>
            <Text style={estilos.lineaCliente}>
              {datos.cliente.codigoPostal} {datos.cliente.localidad}
            </Text>
            <Text style={estilos.lineaCliente}>{datos.cliente.pais}</Text>
          </View>
          <View style={estilos.bloqueEmpresa}>
            <Text style={[estilos.rotulo, estilos.lineaEmpresa, { fontWeight: 700, fontSize: 11 }]}>
              EMPRESA:
            </Text>
            {EMPRESA.map((linea) => (
              <Text key={linea} style={estilos.lineaEmpresa}>
                {linea}
              </Text>
            ))}
          </View>
        </View>

        <View style={estilos.tabla}>
          {datos.lineas.map((linea) => {
            const producto = resolverProducto(linea.productoId)
            return (
              // Una fila nunca se parte entre páginas; la lista sí puede partirse.
              <View key={linea.productoId} style={estilos.fila} wrap={false}>
                <View style={estilos.filaCabecera}>
                  <Text style={estilos.nombreProducto}>{producto.nombre}</Text>
                  <Text style={estilos.importeLinea}>
                    {linea.cantidad} × {importe(linea.precioUnitario, moneda.simbolo)} ={' '}
                    {importe(calcularSubtotal(linea), moneda.simbolo)}
                  </Text>
                </View>
                <View style={estilos.descripcion}>
                  {producto.descripcion.map((texto, indice) => (
                    <Text key={`${linea.productoId}-${indice}`} style={estilos.lineaDescripcion}>
                      {texto || ' '}
                    </Text>
                  ))}
                </View>
              </View>
            )
          })}
        </View>

        <View style={estilos.barraTotal} wrap={false}>
          <Text style={estilos.rotuloTotal}>TOTAL</Text>
          <Text style={estilos.importeTotal}>{importe(total, moneda.simbolo)}</Text>
        </View>

        {/* Sin `wrap={false}`: una nota larga debe poder partirse entre páginas.
            Si no, react-pdf comprime la página para meter el bloque indivisible,
            solapa el texto y recorta las notas al llegar al borde. */}
        <View style={estilos.notas}>
          <Text style={estilos.rotuloNotas}>NOTAS:</Text>
          {datos.notas ? <Text style={estilos.textoNotas}>{datos.notas}</Text> : null}
        </View>
      </Page>

      <Page size="A4" style={estilos.pagina}>
        <Cabecera fecha={fecha} />
        <View style={estilos.huecoPagina2} />
        <View style={estilos.regla} />
        <View style={estilos.datosBancarios}>
          {DATOS_BANCARIOS[moneda.codigo].map((linea, indice) => (
            <Text
              key={`${moneda.codigo}-${indice}`}
              style={linea ? estilos.lineaBanco : estilos.lineaBancoVacia}
            >
              {linea || ' '}
            </Text>
          ))}
        </View>
      </Page>
    </Document>
  )
}
