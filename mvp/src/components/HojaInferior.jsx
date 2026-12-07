import { useEffect, useId, useRef } from 'react'
import Icono from './Icono.jsx'

// Hoja que sube desde abajo en el celular (y un cuadro centrado en la computadora).
// Usa <dialog>: queda por encima de todo, atrapa el foco y se cierra con Esc o tocando afuera.
export default function HojaInferior({ abierta, onCerrar, titulo, children }) {
  const ref = useRef(null)
  const idTitulo = useId()

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (!abierta) {
      if (dialogo.open) dialogo.close()
      return
    }
    if (!dialogo.open) {
      dialogo.showModal()
      // El foco va a la hoja (no al botón de cerrar): el lector de pantalla lee el título primero
      dialogo.focus({ preventScroll: true })
    }
    // Mientras está abierta, la página de atrás no se desplaza (iPhone)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [abierta])

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      tabIndex={-1}
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === ref.current) onCerrar()
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-tinta shadow-2xl outline-none open:[animation:subir-hoja_0.28s_cubic-bezier(0.2,0.8,0.2,1)] md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-3xl md:open:[animation:aparecer_0.2s_ease-out]"
    >
      <div className="pb-seguro">
        <div className="sticky top-0 z-10 bg-white px-5 pt-2.5 pb-2">
          <span className="mx-auto mb-2 block h-1 w-10 rounded-full bg-linea md:hidden" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={idTitulo} className="text-xl font-bold">
              {titulo}
            </h2>
            <button type="button" onClick={onCerrar} className="-mr-2 grid size-10 place-items-center rounded-full text-gris hover:bg-fondo" aria-label="Cerrar">
              <Icono nombre="cerrar" />
            </button>
          </div>
        </div>
        <div className="px-5 pb-5">{children}</div>
      </div>
    </dialog>
  )
}

// Lista de opciones de una sola elección para usar dentro de la hoja
export function OpcionesHoja({ opciones, valor, onElegir }) {
  return (
    <ul className="-mx-2 flex flex-col">
      {opciones.map((o) => {
        const elegida = o.valor === valor
        return (
          <li key={o.valor}>
            <button
              type="button"
              onClick={() => onElegir(o.valor)}
              aria-pressed={elegida}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-base transition-colors active:bg-fondo ${elegida ? 'font-bold text-vino' : 'text-tinta'}`}
            >
              <span>
                {o.texto}
                {o.detalle ? <span className="block text-sm font-normal text-gris">{o.detalle}</span> : null}
              </span>
              {elegida ? <Icono nombre="check" className="size-5 shrink-0" grosor={2.5} /> : null}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
