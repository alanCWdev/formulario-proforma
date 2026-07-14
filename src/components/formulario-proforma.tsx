import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'

import { LineasPrograma } from '@/components/lineas-programa'
import { MarcaObligatoria } from '@/components/marca-obligatoria'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Toaster } from '@/components/ui/sonner'
import { Textarea } from '@/components/ui/textarea'
import { MONEDAS } from '@/data/catalogo'
import { esquemaProforma, type DatosProforma } from '@/lib/proforma'

const CLASE_INPUT =
  'h-14 rounded-lg border-cw-line bg-white px-4 text-base text-cw-dark placeholder:text-cw-muted md:text-base focus-visible:border-cw-orange focus-visible:ring-0 aria-invalid:border-cw-error aria-invalid:ring-0'
// `min-w-0` + valor truncado: el disparador nunca desborda su columna, y el
// chevron (que es `shrink-0`) siempre queda dentro. Ver `lineas-programa.tsx`.
const CLASE_DISPARADOR =
  'h-14 w-full min-w-0 justify-between rounded-lg border-cw-line bg-white px-4 text-base text-cw-dark data-[size=default]:h-14 data-placeholder:text-cw-muted focus-visible:border-cw-orange focus-visible:ring-0 aria-invalid:border-cw-error aria-invalid:ring-0'
// `block` en vez del `flex` de shadcn: así el asterisco de obligatorio fluye
// pegado al texto (con `flex` era un item más y en las etiquetas largas se iba
// al extremo derecho de la línea).
const CLASE_ETIQUETA = 'block text-base font-bold text-cw-dark'
const CLASE_PISTA = 'text-base text-cw-muted'
const CLASE_ERROR = 'text-base text-cw-error'
const CLASE_TARJETA = 'gap-5 bg-white ring-1 ring-cw-line'
const CLASE_TITULO = 'font-display text-[22px] font-semibold text-cw-dark'

// Lo que el usuario teclea (entrada del esquema: `notas` es opcional porque
// tiene `.default('')`) frente a lo que Zod devuelve ya validado (DatosProforma).
type EntradaProforma = z.input<typeof esquemaProforma>

const VALORES_INICIALES: EntradaProforma = {
  consultor: { nombre: '', email: '' },
  cliente: {
    nombre: '',
    dniCif: '',
    direccion: '',
    codigoPostal: '',
    localidad: '',
    pais: '',
  },
  moneda: '',
  lineas: [{ productoId: '', cantidad: 1, precioUnitario: 0 }],
  notas: '',
}

export function FormularioProforma() {
  const formulario = useForm<EntradaProforma, unknown, DatosProforma>({
    resolver: zodResolver(esquemaProforma),
    defaultValues: VALORES_INICIALES,
  })

  const enviando = formulario.formState.isSubmitting

  async function enviar(datos: DatosProforma) {
    let respuesta: Response
    try {
      respuesta = await fetch('/api/proforma', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      })
    } catch {
      // Los datos del formulario se conservan: no reseteamos en el camino de error.
      toast.error('No hemos podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
      return
    }

    if (respuesta.status === 401) {
      toast.error('Tu sesión ha caducado. Vuelve a entrar con la contraseña.')
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
      return
    }

    const cuerpo = (await respuesta.json().catch(() => null)) as
      | { ok?: boolean; numeroProforma?: string; error?: string }
      | null

    if (!respuesta.ok) {
      toast.error(cuerpo?.error ?? 'No se ha podido crear la proforma. Inténtalo de nuevo.')
      return
    }

    toast.success(`Proforma ${cuerpo?.numeroProforma ?? ''} creada. Revisa tu correo.`)
    formulario.reset(VALORES_INICIALES)
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-[36px] text-cw-dark">Crear proforma</h1>

      <Form {...formulario}>
        <form
          onSubmit={formulario.handleSubmit(enviar)}
          noValidate
          className="flex flex-col gap-6"
        >
          <Card className={CLASE_TARJETA}>
            <CardHeader>
              <CardTitle>
                <h2 className={CLASE_TITULO}>Datos del consultor</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <FormField
                control={formulario.control}
                name="consultor.email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      Email para recibir el pdf
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormDescription className={CLASE_PISTA}>
                      Añade aquí tu correo para poder revisar la proforma antes
                      de enviársela al cliente.
                    </FormDescription>
                    <FormControl>
                      <Input
                        type="email"
                        autoComplete="email"
                        placeholder="@charlysway.com"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />

              <FormField
                control={formulario.control}
                name="consultor.nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      Tu nombre completo (Consultor o Tutor)
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormDescription className={CLASE_PISTA}>
                      Esto no aparecerá en la proforma.
                    </FormDescription>
                    <FormControl>
                      <Input
                        autoComplete="name"
                        placeholder="Guadalupe Fernández"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className={CLASE_TARJETA}>
            <CardHeader>
              <CardTitle>
                <h2 className={CLASE_TITULO}>Programas</h2>
              </CardTitle>
              <p className={CLASE_PISTA}>
                Añade una línea por programa. El precio unitario aparecerá en la
                proforma con el símbolo de la moneda que elijas más abajo.
              </p>
            </CardHeader>
            <CardContent>
              <LineasPrograma />
            </CardContent>
          </Card>

          <Card className={CLASE_TARJETA}>
            <CardHeader>
              <CardTitle>
                <h2 className={CLASE_TITULO}>Datos del alumno</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <FormField
                control={formulario.control}
                name="cliente.nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      Nombre completo o empresa
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nombre completo o empresa"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />

              <FormField
                control={formulario.control}
                name="cliente.dniCif"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      DNI/CIF
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="DNI/CIF"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />

              <FormField
                control={formulario.control}
                name="cliente.direccion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      Dirección
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Dirección"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={formulario.control}
                  name="cliente.codigoPostal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={CLASE_ETIQUETA}>
                        Código postal
                        <MarcaObligatoria />
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Código postal"
                          aria-required
                          className={CLASE_INPUT}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className={CLASE_ERROR} />
                    </FormItem>
                  )}
                />

                <FormField
                  control={formulario.control}
                  name="cliente.localidad"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={CLASE_ETIQUETA}>
                        Localidad
                        <MarcaObligatoria />
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Localidad"
                          aria-required
                          className={CLASE_INPUT}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className={CLASE_ERROR} />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={formulario.control}
                name="cliente.pais"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      País
                      <MarcaObligatoria />
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="País"
                        aria-required
                        className={CLASE_INPUT}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />

              <FormField
                control={formulario.control}
                name="moneda"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel className={CLASE_ETIQUETA}>
                      Elige la moneda de pago para que aparezcan los datos de
                      transferencia en la proforma
                      <MarcaObligatoria />
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger aria-required className={CLASE_DISPARADOR}>
                          <SelectValue placeholder="Elige una moneda" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white text-cw-dark">
                        {MONEDAS.map((moneda) => (
                          <SelectItem
                            key={moneda.codigo}
                            value={moneda.codigo}
                            className="min-h-12 text-base text-cw-dark"
                          >
                            {moneda.nombre} ({moneda.simbolo})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className={CLASE_TARJETA}>
            <CardContent>
              <FormField
                control={formulario.control}
                name="notas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={CLASE_ETIQUETA}>
                      ¿Quieres añadir alguna nota personalizada?
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={5}
                        className="min-h-32 rounded-lg border-cw-line bg-white px-4 py-3 text-base text-cw-dark md:text-base focus-visible:border-cw-orange focus-visible:ring-0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className={CLASE_ERROR} />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={enviando}
            className="h-12 min-h-12 w-full rounded-lg bg-cw-orange px-6 text-base font-bold text-white hover:bg-cw-orange-600 sm:w-auto sm:self-start sm:px-10"
          >
            {enviando ? 'Generando…' : 'Enviar'}
          </Button>
        </form>
      </Form>

      <Toaster theme="light" position="top-center" richColors closeButton />
    </div>
  )
}
