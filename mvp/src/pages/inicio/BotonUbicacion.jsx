import { useState } from 'react'
import Aviso from '../../components/Aviso.jsx'
import HojaInferior from '../../components/HojaInferior.jsx'
import Icono from '../../components/Icono.jsx'
import { CENTRO_TARIJA, esCentro, pedirUbicacion } from '../../lib/geo'

// Desde dónde se calculan las distancias (RNF-07). Abre una hoja para elegir.
export default function BotonUbicacion({ ubicacion, onCambiar, className = '' }) {
  const [abierta, setAbierta] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState('')

  async function usarMiUbicacion() {
    setBuscando(true)
    setError('')
    try {
      onCambiar(await pedirUbicacion())
      setAbierta(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setBuscando(false)
    }
  }

  const centro = esCentro(ubicacion)

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className={`inline-flex max-w-full items-center gap-1 rounded-full font-semibold text-tinta ${className}`}
        aria-label={`Distancias desde ${ubicacion.nombre}. Cambiar`}
      >
        <Icono nombre="pin" className="size-4 shrink-0 text-vino" />
        <span className="truncate">{ubicacion.nombre}</span>
        <Icono nombre="abajo" className="size-4 shrink-0 text-gris" />
      </button>

      <HojaInferior abierta={abierta} onCerrar={() => setAbierta(false)} titulo="¿Desde dónde buscas?">
        <p className="text-gris">Las distancias de cada plato se calculan desde aquí.</p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={usarMiUbicacion}
            disabled={buscando}
            className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 text-left font-semibold transition-colors ${!centro ? 'border-vino bg-vino-suave/50' : 'border-linea'}`}
          >
            <Icono nombre="pin" className="size-5 text-vino" />
            <span className="flex-1">{buscando ? 'Buscando tu ubicación…' : 'Usar mi ubicación actual'}</span>
            {!centro ? <Icono nombre="check" className="size-5 text-vino" grosor={2.5} /> : null}
          </button>
          <button
            type="button"
            onClick={() => {
              onCambiar(CENTRO_TARIJA)
              setError('')
              setAbierta(false)
            }}
            className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 text-left font-semibold transition-colors ${centro ? 'border-vino bg-vino-suave/50' : 'border-linea'}`}
          >
            <Icono nombre="inicio" className="size-5 text-vino" />
            <span className="flex-1">{CENTRO_TARIJA.nombre}</span>
            {centro ? <Icono nombre="check" className="size-5 text-vino" grosor={2.5} /> : null}
          </button>
        </div>
        {error ? (
          <div className="mt-3">
            <Aviso>{error}</Aviso>
          </div>
        ) : null}
      </HojaInferior>
    </>
  )
}
