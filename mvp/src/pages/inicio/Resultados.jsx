import { useMemo, useState } from 'react'
import Aviso from '../../components/Aviso.jsx'
import ComoOrdenamos from '../../components/ComoOrdenamos.jsx'
import { ListaEsqueleto } from '../../components/Esqueleto.jsx'
import HojaInferior, { OpcionesHoja } from '../../components/HojaInferior.jsx'
import Icono from '../../components/Icono.jsx'
import TarjetaPlato from '../../components/TarjetaPlato.jsx'
import { nombreCorto } from '../../lib/categorias'
import { abiertoAhora, normalizar } from '../../lib/formato'
import { compararRanking } from '../../lib/ranking'
import BotonUbicacion from './BotonUbicacion.jsx'

const ORDENES = [
  { valor: '', texto: 'Recomendados', detalle: 'Calificación del plato y precio' },
  { valor: 'cerca', texto: 'Más cerca' },
  { valor: 'precio', texto: 'Menor precio' },
]
const PRECIOS = [
  { valor: '', texto: 'Cualquier precio' },
  { valor: '15', texto: 'Hasta Bs 15' },
  { valor: '25', texto: 'Hasta Bs 25' },
  { valor: '35', texto: 'Hasta Bs 35' },
  { valor: '50', texto: 'Hasta Bs 50' },
]
const DISTANCIAS = [
  { valor: '', texto: 'Cualquier distancia' },
  { valor: '1', texto: 'Hasta 1 km' },
  { valor: '2', texto: 'Hasta 2 km' },
  { valor: '5', texto: 'Hasta 5 km' },
]
const ANTOJOS = ['Hamburguesa', 'Salteña', 'Pizza', 'Algo dulce']
const POR_TANDA = 12

const textoDe = (lista, valor) => lista.find((o) => o.valor === valor)?.texto

function coincide(plato, palabras) {
  const texto = normalizar(`${plato.nombre} ${plato.categoria} ${plato.sinonimos} ${plato.restaurante} ${plato.descripcion}`)
  return palabras.every((p) => texto.includes(p))
}

export default function Resultados({ ubicados, error, busqueda, params, cambiar, limpiarFiltros, ubicacion, onUbicacion }) {
  const [hoja, setHoja] = useState(null)
  const cat = params.get('cat') ?? ''
  const precioMax = params.get('precio') ?? ''
  const distanciaMax = params.get('km') ?? ''
  const soloAbiertos = params.get('abierto') === '1'
  const orden = ORDENES.some((o) => o.valor === params.get('orden')) ? params.get('orden') : ''
  const filtrosActivos = [cat, precioMax, distanciaMax, soloAbiertos, orden].filter(Boolean).length

  const resultados = useMemo(() => {
    if (!ubicados) return []
    const palabras = normalizar(busqueda).split(/\s+/).filter(Boolean)
    const lista = ubicados.filter(({ plato, distancia }) => {
      if (palabras.length && !coincide(plato, palabras)) return false
      if (cat && plato.categoria_slug !== cat) return false
      if (precioMax && Number(plato.precio) > Number(precioMax)) return false
      if (soloAbiertos && abiertoAhora(plato.hora_apertura, plato.hora_cierre) === false) return false
      if (distanciaMax && distancia > Number(distanciaMax)) return false
      return true
    })
    if (orden === 'cerca') return lista.toSorted((a, b) => a.distancia - b.distancia)
    if (orden === 'precio') return lista.toSorted((a, b) => Number(a.plato.precio) - Number(b.plato.precio) || compararRanking(a.plato, b.plato))
    return lista
  }, [ubicados, busqueda, cat, precioMax, distanciaMax, soloAbiertos, orden])

  const nombreCategoria = cat ? nombreCorto(cat, ubicados?.find((u) => u.plato.categoria_slug === cat)?.plato.categoria ?? cat) : ''
  const elegir = (clave) => (valor) => {
    cambiar(clave, valor)
    setHoja(null)
  }

  return (
    <>
      {/* Filtros: quedan a mano bajo el encabezado al bajar por la lista */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-30 -mx-4 mt-2 bg-fondo/95 px-4 py-2 backdrop-blur-md md:top-[calc(4rem+env(safe-area-inset-top,0px))]">
        <div className="carril gap-2" role="group" aria-label="Filtros">
          <button type="button" onClick={() => setHoja('orden')} className={`chip ${orden ? 'chip-activo' : ''}`} aria-haspopup="dialog">
            <Icono nombre="ordenar" className="size-4" />
            {textoDe(ORDENES, orden)}
            <Icono nombre="abajo" className="size-4" />
          </button>
          {cat ? (
            <button type="button" onClick={() => cambiar('cat', '')} className="chip chip-activo" aria-label={`Quitar la categoría ${nombreCategoria}`}>
              {nombreCategoria}
              <Icono nombre="cerrar" className="size-4" grosor={2.4} />
            </button>
          ) : null}
          <button type="button" onClick={() => setHoja('precio')} className={`chip ${precioMax ? 'chip-activo' : ''}`} aria-haspopup="dialog">
            {precioMax ? textoDe(PRECIOS, precioMax) : 'Precio'}
            <Icono nombre="abajo" className="size-4" />
          </button>
          <button type="button" onClick={() => setHoja('distancia')} className={`chip ${distanciaMax ? 'chip-activo' : ''}`} aria-haspopup="dialog">
            {distanciaMax ? textoDe(DISTANCIAS, distanciaMax) : 'Distancia'}
            <Icono nombre="abajo" className="size-4" />
          </button>
          <button type="button" onClick={() => cambiar('abierto', soloAbiertos ? '' : '1')} className={`chip ${soloAbiertos ? 'chip-activo' : ''}`} aria-pressed={soloAbiertos}>
            <span className={`size-2 rounded-full ${soloAbiertos ? 'bg-white' : 'bg-vinedo'}`} aria-hidden="true" />
            Abierto ahora
          </button>
          {filtrosActivos ? (
            <button type="button" onClick={limpiarFiltros} className="chip border-transparent bg-transparent text-vino">
              Quitar filtros
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm text-gris">
        <p>
          {ubicados ? (
            <>
              <strong className="text-tinta">
                {resultados.length} {resultados.length === 1 ? 'plato' : 'platos'}
              </strong>
              {busqueda ? ` para "${busqueda}"` : nombreCategoria ? ` en ${nombreCategoria}` : ''}
            </>
          ) : (
            'Buscando platos…'
          )}
        </p>
        <button type="button" onClick={() => setHoja('como')} className="inline-flex items-center gap-1 font-semibold text-vino">
          <Icono nombre="info" className="size-4" />
          ¿Cómo ordenamos?
        </button>
      </div>
      <div className="mt-1 text-sm text-gris">
        Distancias desde <BotonUbicacion ubicacion={ubicacion} onCambiar={onUbicacion} />
      </div>

      <section className="mt-4" aria-live="polite">
        {error ? (
          <Aviso tipo="error">{error}</Aviso>
        ) : !ubicados ? (
          <ListaEsqueleto />
        ) : resultados.length === 0 ? (
          <SinResultados texto={busqueda} hayFiltros={filtrosActivos > 0} onElegir={(a) => cambiar('q', a)} onLimpiar={limpiarFiltros} />
        ) : (
          <Lista key={`${busqueda}|${params.toString()}`} resultados={resultados} conPosicion={!orden} />
        )}
      </section>

      <HojaInferior abierta={hoja === 'orden'} onCerrar={() => setHoja(null)} titulo="Ordenar por">
        <OpcionesHoja opciones={ORDENES} valor={orden} onElegir={elegir('orden')} />
      </HojaInferior>
      <HojaInferior abierta={hoja === 'precio'} onCerrar={() => setHoja(null)} titulo="Precio máximo">
        <OpcionesHoja opciones={PRECIOS} valor={precioMax} onElegir={elegir('precio')} />
      </HojaInferior>
      <HojaInferior abierta={hoja === 'distancia'} onCerrar={() => setHoja(null)} titulo="Distancia máxima">
        <OpcionesHoja opciones={DISTANCIAS} valor={distanciaMax} onElegir={elegir('km')} />
      </HojaInferior>
      <HojaInferior abierta={hoja === 'como'} onCerrar={() => setHoja(null)} titulo="¿Cómo ordenamos los platos?">
        <ComoOrdenamos />
      </HojaInferior>
    </>
  )
}

// La lista no es infinita: muestra una tanda y la persona decide si quiere ver más
function Lista({ resultados, conPosicion }) {
  const [cantidad, setCantidad] = useState(POR_TANDA)
  const visibles = resultados.slice(0, cantidad)
  const quedan = resultados.length - visibles.length
  return (
    <>
      <ol className="grid gap-x-6 gap-y-1 md:grid-cols-2">
        {visibles.map(({ plato, distancia }, i) => (
          <TarjetaPlato key={plato.id} plato={plato} distancia={distancia} posicion={conPosicion ? i + 1 : null} />
        ))}
      </ol>
      {quedan > 0 ? (
        <div className="mt-6 flex flex-col items-center gap-1">
          <button type="button" onClick={() => setCantidad((c) => c + POR_TANDA)} className="boton-secundario w-full max-w-xs">
            Ver {Math.min(quedan, POR_TANDA)} platos más
          </button>
          <p className="text-sm text-gris">
            Viendo {visibles.length} de {resultados.length}
          </p>
        </div>
      ) : resultados.length > POR_TANDA ? (
        <p className="mt-6 text-center text-sm text-gris">Viste los {resultados.length} platos.</p>
      ) : null}
    </>
  )
}

function SinResultados({ texto, hayFiltros, onElegir, onLimpiar }) {
  return (
    <div className="mx-auto max-w-md px-2 py-10 text-center">
      <img src="/marca/antojo-isotipo.svg" alt="" aria-hidden="true" className="mx-auto size-14 opacity-80" />
      <p className="mt-4 font-display text-xl font-bold">{texto ? `No encontramos platos para "${texto}"` : 'No hay platos con estos filtros'}</p>
      <p className="mt-1 text-gris">Prueba con otro antojo{hayFiltros ? ' o quita algún filtro' : ''}.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {hayFiltros ? (
          <button type="button" className="boton px-4 py-2 text-sm" onClick={onLimpiar}>
            Quitar filtros
          </button>
        ) : null}
        {ANTOJOS.map((a) => (
          <button key={a} type="button" className="chip" onClick={() => onElegir(a)}>
            {a}
          </button>
        ))}
      </div>
    </div>
  )
}
