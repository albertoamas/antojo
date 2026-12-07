import { useActualizacion, useEnLinea } from '../lib/pwa'
import Icono from './Icono.jsx'

// Avisos propios de la app instalada: sin conexión y versión nueva disponible
export default function EstadoApp() {
  const enLinea = useEnLinea()
  const { hay, actualizar } = useActualizacion()

  return (
    <div className="no-imprimir" aria-live="polite">
      {enLinea ? null : (
        <p role="status" className="flex items-center justify-center gap-2 bg-tinta px-4 py-2 text-center text-sm font-semibold text-white">
          <Icono nombre="sinConexion" className="size-4 shrink-0" />
          Sin conexión. Ves los platos que ya habías cargado.
        </p>
      )}
      {hay ? (
        <div
          role="status"
          className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-[1900] mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-tinta p-2 pl-4 text-sm text-white shadow-xl md:bottom-5"
        >
          <span className="flex-1 font-semibold">Hay una versión nueva de Antojo.</span>
          <button type="button" onClick={actualizar} className="rounded-xl bg-aji px-3.5 py-2 font-bold text-vino-oscuro active:scale-95">
            Actualizar
          </button>
        </div>
      ) : null}
    </div>
  )
}
