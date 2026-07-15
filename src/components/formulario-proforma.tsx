import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'

import { LineasPrograma } from '@/components/lineas-programa'
import { MarcaObligatoria } from '@/components/marca-obligatoria'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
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

  // Estado propio: si reutilizáramos `isSubmitting`, previsualizar bloquearía el
  // botón de enviar (y al revés).
  const [previsualizando, setPrevisualizando] = useState(false)
  const [urlPrevia, setUrlPrevia] = useState<string | null>(null)

  function cerrarPrevia() {
    if (urlPrevia) URL.revokeObjectURL(urlPrevia)
    setUrlPrevia(null)
  }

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

  async function previsualizar() {
    const escritorio = window.matchMedia('(min-width: 768px)').matches
    // En móvil el PDF embebido en un iframe se comporta mal, así que va a una
    // pestaña. Hay que abrirla aquí, de forma síncrona: después de un `await` el
    // bloqueador de popups la mataría.
    const pestaña = escritorio ? null : window.open('', '_blank')

    // Se activa ANTES del `await formulario.trigger()`: si no, durante ese await
    // `previsualizando` sigue en `false` y el botón "Enviar" queda habilitado,
    // pudiendo dispararse un envío real mientras la previa está en marcha.
    setPrevisualizando(true)
    if (!(await formulario.trigger())) {
      pestaña?.close()
      setPrevisualizando(false)
      return
    }

    try {
      const datos = esquemaProforma.parse(formulario.getValues())
      const respuesta = await fetch('/api/proforma/vista-previa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      })

      if (respuesta.status === 401) {
        pestaña?.close()
        toast.error('Tu sesión ha caducado. Vuelve a entrar con la contraseña.')
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
        return
      }

      if (!respuesta.ok) {
        pestaña?.close()
        const cuerpo = (await respuesta.json().catch(() => null)) as { error?: string } | null
        toast.error(cuerpo?.error ?? 'No se ha podido generar la vista previa. Inténtalo de nuevo.')
        return
      }

      const url = URL.createObjectURL(await respuesta.blob())
      if (pestaña) pestaña.location.href = url
      else
        // Revocamos la URL anterior (si la había) antes de sobrescribirla: si no,
        // al previsualizar varias veces sin cerrar el modal el blob previo queda
        // huérfano y nunca se libera. Forma funcional para no depender de un
        // `urlPrevia` obsoleto en el closure.
        setUrlPrevia((anterior) => {
          if (anterior) URL.revokeObjectURL(anterior)
          return url
        })
    } catch {
      pestaña?.close()
      toast.error('No hemos podido conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setPrevisualizando(false)
    }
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

          <div className="flex flex-col gap-3 sm:flex-row sm:self-start">
            <Button
              type="submit"
              disabled={enviando || previsualizando}
              className="h-12 min-h-12 w-full rounded-lg bg-cw-orange px-6 text-base font-bold text-white hover:bg-cw-orange-600 sm:w-auto sm:px-10"
            >
              {enviando ? 'Generando…' : 'Enviar'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={previsualizar}
              disabled={enviando || previsualizando}
              className="h-12 min-h-12 w-full rounded-lg border-cw-line bg-white px-6 text-base font-bold text-cw-dark hover:bg-cw-line/30 sm:w-auto sm:px-10"
            >
              {previsualizando ? 'Preparando…' : 'Previsualizar'}
            </Button>
          </div>
        </form>
      </Form>

      <Dialog open={urlPrevia !== null} onOpenChange={(abierto) => !abierto && cerrarPrevia()}>
        <DialogContent className="grid-rows-[auto_1fr] h-[90vh] w-[95vw] max-w-5xl gap-4 sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="font-display text-[22px] text-cw-dark">
              Vista previa de la proforma
            </DialogTitle>
          </DialogHeader>
          {urlPrevia && (
            <iframe
              src={urlPrevia}
              title="Vista previa de la proforma"
              className="h-full min-h-0 w-full rounded-lg border border-cw-line"
            />
          )}
        </DialogContent>
      </Dialog>

      <Toaster theme="light" position="top-center" richColors closeButton />
    </div>
  )
}
