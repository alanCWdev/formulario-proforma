/**
 * El asterisco que marca un campo obligatorio, como en el formulario original.
 * Es decorativo (`aria-hidden`): quien use un lector de pantalla se entera de
 * que el campo es obligatorio por el `aria-required` del propio control, no
 * oyendo "asterisco" al final de cada etiqueta.
 */
export function MarcaObligatoria() {
  return (
    <span aria-hidden="true" className="ml-0.5 font-normal text-cw-muted">
      *
    </span>
  )
}
