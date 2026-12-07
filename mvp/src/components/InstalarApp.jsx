import { useState } from 'react'
import { useInstalacion } from '../lib/pwa'

function IconoCompartirIos() {
  return (
    <svg viewBox="0 0 24 24" className="inline size-4 -translate-y-px text-vino" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Compartir">
      <path d="M12 3v12M8 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8" strokeLinecap="round" />
    </svg>
  )
}

// En iPhone no hay botón de instalar: se explica el camino de Safari, paso a paso
export function PasosIos() {
  return (
    <ol className="flex flex-col gap-3 text-base">
      <li className="flex gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-vino-suave font-bold text-vino">1</span>
        <span>
          Abre Antojo en <strong>Safari</strong> y toca <IconoCompartirIos /> <strong>Compartir</strong>.
        </span>
      </li>
      <li className="flex gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-vino-suave font-bold text-vino">2</span>
        <span>
          Elige <strong>Agregar a inicio</strong> y confirma con <strong>Agregar</strong>.
        </span>
      </li>
      <li className="flex gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-vino-suave font-bold text-vino">3</span>
        <span>Abre Antojo desde el ícono de tu pantalla, como cualquier app.</span>
      </li>
    </ol>
  )
}

// Tarjeta de la página de cuenta
export function TarjetaInstalar() {
  const { modo, instalar } = useInstalacion()
  const [verPasos, setVerPasos] = useState(false)
  if (!modo) return null
  return (
    <section className="mt-6 rounded-2xl border border-linea bg-white p-4">
      <div className="flex items-center gap-3">
        <img src="/iconos/icono-192.png" alt="" aria-hidden="true" className="size-12 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-base font-bold">Instala Antojo</h2>
          <p className="text-sm text-gris">Ábrelo desde tu pantalla de inicio, sin pasar por la tienda.</p>
        </div>
        {modo === 'nativa' ? (
          <button type="button" className="boton px-3.5 py-2 text-sm" onClick={instalar}>
            Instalar
          </button>
        ) : verPasos ? null : (
          <button type="button" className="boton px-3.5 py-2 text-sm" onClick={() => setVerPasos(true)}>
            Cómo instalar
          </button>
        )}
      </div>
      {modo === 'ios' && verPasos ? (
        <div className="mt-4 border-t border-linea pt-4">
          <PasosIos />
        </div>
      ) : null}
    </section>
  )
}

// Enlace discreto para el pie de página (computadora)
export function BotonInstalar() {
  const { modo, instalar } = useInstalacion()
  if (modo !== 'nativa') return null
  return (
    <button type="button" onClick={instalar} className="text-left font-semibold text-vino hover:underline">
      Instalar la app
    </button>
  )
}
