import { describe, expect, test } from 'vitest'
import {
  calcularSubtotal,
  calcularTotal,
  esquemaProforma,
  nombreArchivo,
  numeroProforma,
  resolverProducto,
} from './proforma'

const proformaValida = {
  consultor: { nombre: 'Guadalupe Fernández', email: 'guada@charlysway.com' },
  cliente: {
    nombre: 'Beatriz Romero Marin',
    dniCif: '02250504T',
    direccion: 'madrid 105/3C',
    codigoPostal: '28902',
    localidad: 'Getafe',
    pais: 'España',
  },
  moneda: 'EUR',
  lineas: [{ productoId: 'pro', cantidad: 3, precioUnitario: 1680 }],
  notas: '',
}

describe('cálculo', () => {
  test('el subtotal multiplica cantidad por precio', () => {
    expect(calcularSubtotal({ cantidad: 3, precioUnitario: 1680 })).toBe(5040)
  })

  test('el subtotal redondea a 2 decimales', () => {
    expect(calcularSubtotal({ cantidad: 3, precioUnitario: 10.005 })).toBe(30.02)
  })

  test('el total suma todas las líneas', () => {
    const lineas = [
      { productoId: 'pro', cantidad: 3, precioUnitario: 1680 },
      { productoId: 'essential', cantidad: 2, precioUnitario: 900 },
    ]
    expect(calcularTotal(lineas)).toBe(6840)
  })

  test('el total de una lista vacía es 0', () => {
    expect(calcularTotal([])).toBe(0)
  })
})

describe('numeroProforma', () => {
  test('combina DNI y fecha en formato AAAAMMDD', () => {
    expect(numeroProforma('02250504T', new Date('2026-07-14T10:00:00Z')))
      .toBe('02250504T-20260714')
  })

  test('normaliza el DNI a mayúsculas y sin espacios', () => {
    expect(numeroProforma(' 02250504t ', new Date('2026-07-14T10:00:00Z')))
      .toBe('02250504T-20260714')
  })
})

describe('nombreArchivo', () => {
  test('antepone el prefijo y la extensión', () => {
    expect(nombreArchivo('02250504T-20260714'))
      .toBe('proforma-02250504T-20260714.pdf')
  })
})

describe('resolverProducto', () => {
  test('devuelve nombre y descripción de un programa', () => {
    const producto = resolverProducto('pro')
    expect(producto.nombre).toBe("Charly's Way Pro - Accelerator Program - Curso Intensivo")
    expect(producto.descripcion.length).toBeGreaterThan(0)
  })

  test('un pack usa el nombre corto y suma descripciones sin nombrar los programas', () => {
    const producto = resolverProducto('sprint')
    // En la proforma el pack se identifica por su nombre corto, sin listar los
    // programas que incluye (eso queda solo para el desplegable).
    expect(producto.nombre).toBe('Pack Sprint')
    // La explicación del pack va primero...
    expect(producto.descripcion[0]).toMatch(/quizzes/i)
    // ...y después se concatenan las descripciones de los programas, pero SIN
    // sus nombres, que no deben aparecer en el PDF.
    expect(producto.descripcion).not.toContain("Charly's Way Basic")
    expect(producto.descripcion).not.toContain("Charly's Way Essential")
    expect(producto.descripcion).not.toContain(
      "Charly's Way Pro - Accelerator Program - Curso Intensivo",
    )
    // El contenido de las descripciones sí se conserva (p. ej. la línea de acceso).
    expect(producto.descripcion).toContain('Acceso a la plataforma durante 12 meses')
  })

  test('lanza error si el producto no existe', () => {
    expect(() => resolverProducto('inventado')).toThrow(/no existe/i)
  })
})

describe('esquemaProforma', () => {
  test('acepta una proforma válida', () => {
    expect(esquemaProforma.safeParse(proformaValida).success).toBe(true)
  })

  test('rechaza email inválido', () => {
    const datos = { ...proformaValida, consultor: { nombre: 'X', email: 'no-es-email' } }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza cantidad menor que 1', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: 0, precioUnitario: 100 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza precio negativo', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: 1, precioUnitario: -5 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza una proforma sin líneas', () => {
    expect(esquemaProforma.safeParse({ ...proformaValida, lineas: [] }).success).toBe(false)
  })

  test('rechaza productos repetidos en dos líneas', () => {
    const datos = {
      ...proformaValida,
      lineas: [
        { productoId: 'pro', cantidad: 1, precioUnitario: 100 },
        { productoId: 'pro', cantidad: 2, precioUnitario: 100 },
      ],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza un producto que no está en el catálogo', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'inventado', cantidad: 1, precioUnitario: 100 }],
    }
    expect(esquemaProforma.safeParse(datos).success).toBe(false)
  })

  test('rechaza una moneda desconocida', () => {
    expect(esquemaProforma.safeParse({ ...proformaValida, moneda: 'JPY' }).success).toBe(false)
  })
})

describe('mensajes en castellano', () => {
  /** Los mensajes de error de una proforma inválida, indexados por campo. */
  function mensajes(datos: unknown): Record<string, string> {
    const resultado = esquemaProforma.safeParse(datos)
    expect(resultado.success).toBe(false)
    if (resultado.success) throw new Error('se esperaba un error')
    return Object.fromEntries(
      resultado.error.issues.map((problema) => [problema.path.join('.'), problema.message]),
    )
  }

  // Los inputs numéricos usan `valueAsNumber`, así que vaciar el campo manda NaN.
  test('una cantidad vacía (NaN) pide escribir la cantidad', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: Number.NaN, precioUnitario: 1680 }],
    }
    expect(mensajes(datos)['lineas.0.cantidad']).toBe('Escribe la cantidad')
  })

  test('un precio vacío (NaN) pide escribir el precio y avisa de puntos y comas', () => {
    const datos = {
      ...proformaValida,
      lineas: [{ productoId: 'pro', cantidad: 1, precioUnitario: Number.NaN }],
    }
    expect(mensajes(datos)['lineas.0.precioUnitario']).toBe(
      'Escribe el precio sin puntos ni comas (p. ej. 1680, no 1.680)',
    )
  })

  test('una moneda inválida pide elegirla de la lista', () => {
    expect(mensajes({ ...proformaValida, moneda: 'JPY' }).moneda)
      .toBe('Elige la moneda de pago de la lista')
  })

  test('una moneda sin elegir pide elegirla de la lista', () => {
    expect(mensajes({ ...proformaValida, moneda: '' }).moneda)
      .toBe('Elige la moneda de pago de la lista')
  })

  test('un formulario vacío no devuelve ni un solo mensaje en inglés', () => {
    const vacio = {
      consultor: { nombre: '', email: '' },
      cliente: { nombre: '', dniCif: '', direccion: '', codigoPostal: '', localidad: '', pais: '' },
      moneda: '',
      lineas: [{ productoId: '', cantidad: Number.NaN, precioUnitario: Number.NaN }],
      notas: '',
    }
    const todos = Object.values(mensajes(vacio))
    expect(todos).toHaveLength(12)
    for (const mensaje of todos) {
      expect(mensaje).not.toMatch(/Invalid|expected|received|NaN/i)
    }
  })
})
