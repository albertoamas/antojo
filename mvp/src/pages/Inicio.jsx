import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Aviso from '../components/Aviso.jsx'
import Icono from '../components/Icono.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { registrarEvento } from '../lib/eventos'
import { normalizar } from '../lib/formato'
import { distanciaKm, guardarUbicacion, leerUbicacion } from '../lib/geo'
import { compararRanking } from '../lib/ranking'
import { supabase } from '../lib/supabase'
import BotonUbicacion from './inicio/BotonUbicacion.jsx'
import Portada from './inicio/Portada.jsx'
import Resultados from './inicio/Resultados.jsx'

const SUGERENCIAS = ['hamburguesa', 'salteña', 'saice', 'algo dulce', 'alitas', 'pizza', 'lomito']

// Los platos se guardan mientras la app está abierta: al volver de un plato la portada aparece al instante
let platosGuardados = null

export default function Inicio() {
  const { usuario, nombre } = useAuth()
  const [params, setParams] = useSearchParams()
  const [platos, setPlatos] = useState(platosGuardados)
  const [error, setError] = useState('')
  const [ubicacion, setUbicacion] = useState(leerUbicacion)
  const [sugerencia, setSugerencia] = useState(0)
  const entrada = useRef(null)

  // Cualquier parámetro en la dirección (incluso "?q=" vacío) muestra la lista de resultados
  const buscando = params.toString() !== ''
  const texto = params.get('q') ?? ''
  const busqueda = useDeferredValue(texto)

  useEffect(() => {
    supabase
      .from('platos_ranking')
      .select('*')
      .then(({ data, error: e }) => {
        if (e) {
          if (!platosGuardados) setError('No pudimos cargar los platos. Revisa tu conexión y vuelve a intentarlo.')
          return
        }
        platosGuardados = data
        setPlatos(data)
        setError('')
      })
  }, [])

  // El ejemplo del buscador cambia mientras está vacío
  useEffect(() => {
    if (texto) return
    const intervalo = setInterval(() => setSugerencia((s) => (s + 1) % SUGERENCIAS.length), 2600)
    return () => clearInterval(intervalo)
  }, [texto])

  // Al pasar de la portada a la lista (o volver) se empieza desde arriba
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [buscando])

  // La pestaña "Buscar" abre la lista con el buscador listo para escribir
  const pidioBuscar = params.toString() === 'q='
  useEffect(() => {
    if (pidioBuscar) entrada.current?.focus({ preventScroll: true })
  }, [pidioBuscar])

  // Registra la búsqueda cuando la persona deja de escribir (estadística "lo más buscado")
  useEffect(() => {
    const termino = normalizar(busqueda)
    if (termino.length < 3) return
    const espera = setTimeout(() => registrarEvento({ tipo: 'busqueda', termino: termino.slice(0, 80) }), 1200)
    return () => clearTimeout(espera)
  }, [busqueda])

  // Todos los platos con su distancia, en el orden del ranking (RN-04)
  const ubicados = useMemo(() => {
    if (!platos) return null
    return platos.map((plato) => ({ plato, distancia: distanciaKm(ubicacion, plato) })).toSorted((a, b) => compararRanking(a.plato, b.plato))
  }, [platos, ubicacion])

  function cambiar(clave, valor) {
    setParams(
      (actual) => {
        const nuevo = new URLSearchParams(actual)
        if (valor || clave === 'q') nuevo.set(clave, valor)
        else nuevo.delete(clave)
        // Quitar el último filtro no devuelve a la portada: se queda en la lista completa
        if (nuevo.toString() === '') nuevo.set('q', '')
        return nuevo
      },
      // Pasar de la portada a la lista crea un paso en el historial (el botón atrás vuelve a la portada)
      { replace: buscando },
    )
  }

  const irA = (nuevos) => setParams(nuevos)
  const limpiarFiltros = () => setParams({ q: texto }, { replace: true })
  const volverAPortada = () => setParams({}, { replace: true })

  function cambiarUbicacion(nueva) {
    setUbicacion(nueva)
    guardarUbicacion(nueva)
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-3 pb-8 md:pt-8">
      {buscando ? null : (
        <div className="animar-aparecer">
          <p className="text-sm text-gris">
            Distancias desde <BotonUbicacion ubicacion={ubicacion} onCambiar={cambiarUbicacion} />
          </p>
          <h1 className="mt-3 text-[2rem] leading-[1.05] font-extrabold tracking-tight sm:text-5xl">
            {usuario && nombre ? `${nombre.split(' ')[0]}, ¿qué se te antoja hoy?` : '¿Qué se te antoja hoy?'}
          </h1>
        </div>
      )}

      <form
        role="search"
        className={buscando ? 'mt-1' : 'mt-4'}
        onSubmit={(e) => {
          e.preventDefault()
          // En el celular, "Buscar" en el teclado lo cierra para ver los resultados
          entrada.current?.blur()
        }}
      >
        <div className="flex items-center gap-2">
          {buscando ? (
            <button
              type="button"
              onClick={volverAPortada}
              className="grid size-12 shrink-0 place-items-center rounded-full border border-linea bg-white text-tinta active:bg-fondo"
              aria-label="Volver al inicio"
            >
              <Icono nombre="atras" />
            </button>
          ) : null}
          <div className="relative min-w-0 flex-1">
            <label htmlFor="busqueda" className="sr-only">
              Busca un plato
            </label>
            <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-vino" grosor={2.4} />
            <input
              ref={entrada}
              id="busqueda"
              type="search"
              enterKeyHint="search"
              value={texto}
              onChange={(e) => cambiar('q', e.target.value)}
              placeholder={`Prueba con "${SUGERENCIAS[sugerencia]}"`}
              autoComplete="off"
              autoCorrect="off"
              className="h-12 w-full rounded-2xl border border-linea bg-white pr-11 pl-12 text-base font-medium shadow-[0_1px_2px_rgba(35,26,32,0.06)] transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-gris/80 focus:border-vino focus:shadow-[0_0_0_4px_rgba(122,31,61,0.1)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {texto ? (
              <button
                type="button"
                onClick={() => {
                  cambiar('q', '')
                  entrada.current?.focus()
                }}
                className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-gris active:bg-fondo"
                aria-label="Borrar la búsqueda"
              >
                <Icono nombre="cerrar" className="size-4" grosor={2.4} />
              </button>
            ) : null}
          </div>
        </div>
      </form>

      {buscando ? (
        <Resultados
          ubicados={ubicados}
          error={error}
          busqueda={busqueda}
          params={params}
          cambiar={cambiar}
          limpiarFiltros={limpiarFiltros}
          ubicacion={ubicacion}
          onUbicacion={cambiarUbicacion}
        />
      ) : error ? (
        <div className="mt-6">
          <Aviso tipo="error">{error}</Aviso>
        </div>
      ) : (
        <Portada ubicados={ubicados} ubicacion={ubicacion} irA={irA} />
      )}
    </main>
  )
}
