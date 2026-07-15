import { InfoIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { useId } from 'react'
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'

import { MarcaObligatoria } from '@/components/marca-obligatoria'
import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MONEDAS, PACKS, PROGRAMAS } from '@/data/catalogo'
import { calcularTotal, type DatosProforma } from '@/lib/proforma'

// Mismas clases que el resto del formulario: input de 56px, borde crema,
// foco naranja (el outline global) y error en rojo de marca.
const CLASE_INPUT =
  'h-14 rounded-lg border-cw-line bg-white px-4 text-base text-cw-dark placeholder:text-cw-muted md:text-base focus-visible:border-cw-orange focus-visible:ring-0 aria-invalid:border-cw-error aria-invalid:ring-0'
// `min-w-0` es lo que impide que el nombre largo de un programa estire el
// disparador más allá de la tarjeta (en móvil se salía del viewport y se
// llevaba el chevron por delante): sin él, el ancho mínimo del disparador es
// el de su texto, que no se parte porque el `SelectTrigger` es `whitespace-nowrap`.
const CLASE_DISPARADOR =
  'h-14 w-full min-w-0 justify-between rounded-lg border-cw-line bg-white px-4 text-base text-cw-dark data-[size=default]:h-14 data-placeholder:text-cw-muted focus-visible:border-cw-orange focus-visible:ring-0 aria-invalid:border-cw-error aria-invalid:ring-0'
// `block`: ver la nota en `formulario-proforma.tsx`.
const CLASE_ETIQUETA = 'block text-base font-bold text-cw-dark'
const CLASE_ERROR = 'text-base text-cw-error'

/** Un valor numérico vacío llega como NaN; para el total en vivo cuenta como 0. */
const numeroSeguro = (valor: unknown) =>
  typeof valor === 'number' && Number.isFinite(valor) ? valor : 0

export function LineasPrograma() {
  // Los ids se derivan de useId (estable entre servidor y cliente), no del id
  // aleatorio de useFieldArray, que rompería la hidratación de la isla.
  const idBase = useId()
  const formulario = useFormContext<DatosProforma>()
  const { fields, append, remove } = useFieldArray({
    control: formulario.control,
    name: 'lineas',
  })

  const lineas = useWatch({ control: formulario.control, name: 'lineas' })
  const moneda = useWatch({ control: formulario.control, name: 'moneda' })

  const simbolo = MONEDAS.find((m) => m.codigo === moneda)?.simbolo ?? ''
  const total = calcularTotal(
    (lineas ?? []).map((linea) => ({
      cantidad: numeroSeguro(linea?.cantidad),
      precioUnitario: numeroSeguro(linea?.precioUnitario),
    })),
  )
  const totalFormateado = total.toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const errores = formulario.formState.errors
  const errorLineas = errores.lineas?.root?.message ?? errores.lineas?.message

  return (
    <div className="flex flex-col gap-5">
      {fields.map((campo, indice) => {
        const erroresLinea = errores.lineas?.[indice]
        const idCantidad = `${idBase}-cantidad-${indice}`
        const idPrecio = `${idBase}-precio-${indice}`

        return (
          <div
            key={campo.id}
            className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_6rem_9rem_auto]"
          >
            <FormField
              control={formulario.control}
              name={`lineas.${indice}.productoId`}
              render={({ field }) => (
                <FormItem className="min-w-0">
                  <FormLabel className={CLASE_ETIQUETA}>
                    Programa
                    <MarcaObligatoria />
                  </FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger aria-required className={CLASE_DISPARADOR}>
                        <SelectValue placeholder="Elige un programa" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-white text-cw-dark">
                      <SelectGroup>
                        <SelectLabel className="text-base text-cw-muted">
                          Programas
                        </SelectLabel>
                        {PROGRAMAS.map((programa) => (
                          <SelectItem
                            key={programa.id}
                            value={programa.id}
                            className="min-h-12 text-base text-cw-dark"
                          >
                            {programa.nombre}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                      {PACKS.length > 0 && (
                        <SelectGroup>
                          <SelectLabel className="text-base text-cw-muted">
                            Packs
                          </SelectLabel>
                          {PACKS.map((pack) => (
                            <SelectItem
                              key={pack.id}
                              value={pack.id}
                              className="min-h-12 text-base text-cw-dark"
                            >
                              {pack.nombre}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage className={CLASE_ERROR} />
                </FormItem>
              )}
            />

            <div className="grid min-w-0 gap-2">
              <label htmlFor={idCantidad} className={CLASE_ETIQUETA}>
                Cantidad
                <MarcaObligatoria />
              </label>
              <Input
                id={idCantidad}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                aria-required
                aria-invalid={Boolean(erroresLinea?.cantidad)}
                className={CLASE_INPUT}
                {...formulario.register(`lineas.${indice}.cantidad`, {
                  valueAsNumber: true,
                })}
              />
              {erroresLinea?.cantidad && (
                <p className={CLASE_ERROR}>{erroresLinea.cantidad.message}</p>
              )}
            </div>

            <div className="grid min-w-0 gap-2">
              <label htmlFor={idPrecio} className={`${CLASE_ETIQUETA} whitespace-nowrap`}>
                Precio unitario
                <MarcaObligatoria />
                <span
                  tabIndex={0}
                  role="img"
                  aria-label="Escribe el importe sin puntos ni comas (p. ej. 1680, no 1.680)."
                  title="Escribe el importe sin puntos ni comas (p. ej. 1680, no 1.680)."
                  className="ml-1 inline-flex align-middle text-cw-muted"
                >
                  <InfoIcon className="size-4" aria-hidden="true" />
                </span>
              </label>
              <Input
                id={idPrecio}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                placeholder="1680"
                aria-required
                aria-invalid={Boolean(erroresLinea?.precioUnitario)}
                className={CLASE_INPUT}
                {...formulario.register(`lineas.${indice}.precioUnitario`, {
                  valueAsNumber: true,
                })}
              />
              {erroresLinea?.precioUnitario && (
                <p className={CLASE_ERROR}>
                  {erroresLinea.precioUnitario.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <span
                aria-hidden="true"
                className="hidden text-base font-bold sm:block"
              >
                &nbsp;
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => remove(indice)}
                disabled={fields.length === 1}
                aria-label={`Borrar la línea ${indice + 1}`}
                className="size-12 min-h-12 rounded-lg border-cw-line bg-white text-cw-dark hover:bg-cw-bg-soft disabled:opacity-40 [&_svg:not([class*='size-'])]:size-5"
              >
                <Trash2Icon />
              </Button>
            </div>
          </div>
        )
      })}

      {errorLineas && <p className={CLASE_ERROR}>{errorLineas}</p>}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            append({ productoId: '', cantidad: 1, precioUnitario: 0 })
          }
          className="h-12 min-h-12 gap-2 rounded-lg border-cw-line bg-white px-5 text-base font-bold text-cw-blue hover:bg-cw-bg-soft"
        >
          <PlusIcon />
          Añadir programa
        </Button>

        <p className="text-base text-cw-dark">
          <span className="font-bold">Total: </span>
          <span data-testid="total" className="font-display text-2xl">
            {totalFormateado}
            {simbolo ? ` ${simbolo}` : ''}
          </span>
        </p>
      </div>
    </div>
  )
}
