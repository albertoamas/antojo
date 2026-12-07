import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ComoOrdenamos from '../../components/ComoOrdenamos.jsx'
import { CarruselEsqueleto, Esqueleto } from '../../components/Esqueleto.jsx'
import FotoPlato from '../../components/FotoPlato.jsx'
import HojaInferior from '../../components/HojaInferior.jsx'
import Icono from '../../components/Icono.jsx'
import { PasosIos } from '../../components/InstalarApp.jsx'
import { Isotipo } from '../../components/Logo.jsx'
import { TarjetaCarrusel, TarjetaLocal } from '../../components/TarjetaPlato.jsx'
import { nombreCorto } from '../../lib/categorias'
import { abiertoAhora } from '../../lib/formato'
import { esCentro } from '../../lib/geo'
import { useInstalacion } from '../../lib/pwa'

const POR_FILA = 10
const PRECIO_ECONOMICO = 25

// Portada al estilo de una app de comida: categorías, avisos y filas que se deslizan.
// Termina: cada fila muestra solo lo mejor y "Ver todos" lleva a la lista completa.
export default function Portada({ ubicados, ubicacion, irA }) {
  const [hoja, setHoja] = useState(null)
  const { modo: modoInstalar, instalar } = useInstalacion()

  const filas = useMemo(() => {
    if (!ubicados) return null
    const abiertos = ubicados.filter((u) => abiertoAhora(u.plato.hora_apertura, u.plato.hora_cierre))
    return {
      mejores: ubicados.slice(0, POR_FILA),
      abiertos: abiertos.slice(0, POR_FILA),
      cerca: ubicados.toSorted((a, b) => a.distancia - b.distancia).slice(0, POR_FILA),
      economicos: ubicados.filter((u) => Number(u.plato.precio) <= PRECIO_ECONOMICO).slice(0, POR_FILA),
      categorias: agruparCategorias(ubicados),
      locales: agruparLocales(ubicados).slice(0, POR_FILA),
    }
  }, [ubicados])

  return (
    <>
      <section className="mt-6" aria-labelledby="titulo-categorias">
        <h2 id="titulo-categorias" className="sr-only">
          Categorías
        </h2>
        <ul className="carril gap-4">
          {filas
            ? filas.categorias.map((c) => (
                <li key={c.slug} className="w-[4.75rem] shrink-0">
                  <button type="button" onClick={() => irA({ cat: c.slug })} className="group flex w-full flex-col items-center gap-1.5 text-center">
                    <span className="block size-[4.25rem] overflow-hidden rounded-full ring-1 ring-linea transition-transform duration-150 group-active:scale-95">
                      <FotoPlato url={c.foto} nombre={c.nombre} categoria="" slug={c.slug} className="size-full transition-transform duration-300 group-hover:scale-110" />
                    </span>
                    <span className="text-xs leading-tight font-semibold">{nombreCorto(c.slug, c.nombre)}</span>
                  </button>
                </li>
              ))
            : Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="flex w-[4.75rem] shrink-0 flex-col items-center gap-2">
                  <Esqueleto className="size-[4.25rem] rounded-full" />
                  <Esqueleto className="h-3 w-12" />
                </li>
              ))}
        </ul>
      </section>

      <section className="mt-6" aria-label="Novedades">
        <ul className="carril gap-3">
          <Banner tono="vino" titulo="Las reseñas con QR valen el doble" texto="Escanea el código de la mesa cuando comas en el local." onClick={() => setHoja('orden')} imagen={<Isotipo blanco className="size-16" />} />
          {modoInstalar ? (
            <Banner
              tono="vinedo"
              titulo="Lleva Antojo en tu celular"
              texto="Instálalo y ábrelo como cualquier app, sin pasar por la tienda."
              onClick={() => (modoInstalar === 'nativa' ? instalar() : setHoja('instalar'))}
              imagen={<img src="/iconos/icono-192.png" alt="" className="size-16 rounded-2xl" />}
            />
          ) : null}
          <Banner tono="aji" titulo="¿Tienes un restaurante?" texto="Publica tus platos gratis y sin comisión por venta." a="/panel" imagen={<Isotipo className="size-16" />} />
        </ul>
      </section>

      <Fila titulo="Los mejores de Tarija" verTodos={() => irA({ q: '' })} lista={filas?.mejores} />
      <Fila titulo="Abiertos ahora" verTodos={() => irA({ abierto: '1' })} lista={filas?.abiertos} />
      <Fila titulo={esCentro(ubicacion) ? 'Cerca de la plaza' : 'Cerca de ti'} verTodos={() => irA({ orden: 'cerca' })} lista={filas?.cerca} />
      <Fila titulo={`Hasta Bs ${PRECIO_ECONOMICO}`} verTodos={() => irA({ precio: String(PRECIO_ECONOMICO) })} lista={filas?.economicos} />

      {filas?.locales.length ? (
        <section className="mt-9" aria-labelledby="titulo-locales">
          <h2 id="titulo-locales" className="text-xl font-bold">
            Restaurantes
          </h2>
          <ul className="carril mt-3 gap-3">
            {filas.locales.map((l) => (
              <TarjetaLocal key={l.id} local={l} />
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-10 text-center text-sm text-gris">
        Ningún restaurante puede pagar para aparecer más arriba.{' '}
        <button type="button" onClick={() => setHoja('orden')} className="font-semibold text-vino underline underline-offset-2">
          Así ordenamos
        </button>
      </p>

      <HojaInferior abierta={hoja === 'orden'} onCerrar={() => setHoja(null)} titulo="¿Cómo ordenamos los platos?">
        <ComoOrdenamos />
      </HojaInferior>
      <HojaInferior abierta={hoja === 'instalar'} onCerrar={() => setHoja(null)} titulo="Instala Antojo en tu iPhone">
        <PasosIos />
      </HojaInferior>
    </>
  )
}

const TONOS = {
  vino: 'bg-vino text-white [&_p]:text-vino-suave',
  vinedo: 'bg-vinedo text-white [&_p]:text-vinedo-suave',
  aji: 'bg-aji text-vino-oscuro [&_p]:text-vino-oscuro/80',
}

function Banner({ tono, titulo, texto, imagen, a, onClick }) {
  const clase = `relative flex h-full min-h-32 items-center gap-3 overflow-hidden rounded-3xl p-4 pr-3 text-left transition-transform duration-150 active:scale-[0.98] ${TONOS[tono]}`
  const contenido = (
    <>
      <div className="fondo-patron pointer-events-none absolute inset-y-0 right-0 w-2/5 opacity-15 [mask-image:linear-gradient(to_left,black,transparent)]" aria-hidden="true" />
      <div className="relative min-w-0 flex-1">
        <h3 className="text-lg leading-tight font-extrabold">{titulo}</h3>
        <p className="mt-1 text-sm leading-snug">{texto}</p>
      </div>
      <div className="relative shrink-0" aria-hidden="true">
        {imagen}
      </div>
    </>
  )
  return (
    <li className="w-[85%] max-w-sm shrink-0">
      {a ? (
        <Link to={a} className={clase}>
          {contenido}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={`w-full ${clase}`}>
          {contenido}
        </button>
      )}
    </li>
  )
}

function Fila({ titulo, verTodos, lista }) {
  if (lista && lista.length === 0) return null
  return (
    <section className="mt-9" aria-label={titulo}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{titulo}</h2>
        <button type="button" onClick={verTodos} className="-mr-2 inline-flex items-center rounded-full px-2 py-1 text-sm font-semibold text-vino active:bg-vino-suave">
          Ver todos
          <Icono nombre="adelante" className="size-4" grosor={2.4} />
        </button>
      </div>
      {lista ? (
        <ul className="carril mt-3 gap-3 pb-2">
          {lista.map(({ plato, distancia }) => (
            <TarjetaCarrusel key={plato.id} plato={plato} distancia={distancia} />
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <CarruselEsqueleto />
        </div>
      )}
    </section>
  )
}

// Una entrada por categoría, con la foto de su plato mejor ubicado en el ranking
function agruparCategorias(ubicados) {
  const mapa = new Map()
  for (const { plato } of ubicados) {
    const actual = mapa.get(plato.categoria_slug) ?? { slug: plato.categoria_slug, nombre: plato.categoria, foto: null, total: 0 }
    actual.total += 1
    actual.foto ??= plato.foto_url
    mapa.set(plato.categoria_slug, actual)
  }
  return [...mapa.values()].toSorted((a, b) => b.total - a.total)
}

// Restaurantes con su calificación general (promedio de sus platos ponderado por reseñas)
function agruparLocales(ubicados) {
  const mapa = new Map()
  for (const { plato } of ubicados) {
    const l = mapa.get(plato.restaurante_id) ?? {
      id: plato.restaurante_id,
      nombre: plato.restaurante,
      tipo: plato.restaurante_tipo,
      abierto: abiertoAhora(plato.hora_apertura, plato.hora_cierre),
      foto_url: null,
      categoria: plato.categoria,
      categoria_slug: plato.categoria_slug,
      platos: 0,
      suma: 0,
      resenas: 0,
    }
    l.platos += 1
    l.foto_url ??= plato.foto_url
    if (plato.promedio != null) {
      l.suma += Number(plato.promedio) * plato.n_resenas
      l.resenas += plato.n_resenas
    }
    mapa.set(plato.restaurante_id, l)
  }
  return [...mapa.values()]
    .map((l) => ({ ...l, promedio: l.resenas ? l.suma / l.resenas : null }))
    .toSorted((a, b) => (b.promedio ?? 0) - (a.promedio ?? 0))
}
