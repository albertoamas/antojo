import { Link } from 'react-router-dom'
import { bs, km } from '../lib/formato'
import FotoPlato from './FotoPlato.jsx'
import Icono from './Icono.jsx'
import Sello from './Sello.jsx'

const resenasTexto = (n) => (n === 1 ? '1 reseña' : `${n} reseñas`)

// Fila de una lista: resultados de búsqueda y menú del restaurante
export default function TarjetaPlato({ plato, posicion, distancia, conLocal = true }) {
  return (
    <li>
      <Link to={`/plato/${plato.id}`} className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-white active:bg-white">
        <div className="relative size-[5.5rem] shrink-0 overflow-hidden rounded-xl">
          <FotoPlato url={plato.foto_url} nombre={plato.nombre} categoria="" slug={plato.categoria_slug} className="size-full" />
          {posicion ? (
            <span className="absolute top-1 left-1 grid h-5 min-w-5 place-items-center rounded-full bg-white/95 px-1 font-display text-xs font-bold text-tinta tabular-nums">
              {posicion}
            </span>
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-sans text-base leading-snug font-bold group-hover:text-vino">{plato.nombre}</h3>
          {conLocal ? <p className="truncate text-sm text-gris">{plato.restaurante}</p> : null}
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
            <span className="font-bold text-vinedo tabular-nums">{bs(plato.precio)}</span>
            {distancia != null ? (
              <span className="inline-flex items-center gap-0.5 text-gris">
                <Icono nombre="pin" className="size-3.5" />
                {km(distancia)}
              </span>
            ) : null}
            <span className="text-gris">{resenasTexto(plato.n_resenas)}</span>
          </p>
        </div>
        <Sello promedio={plato.promedio} resenas={plato.n_resenas} />
      </Link>
    </li>
  )
}

// Tarjeta vertical para las filas que se deslizan de la portada
export function TarjetaCarrusel({ plato, distancia }) {
  return (
    <li className="w-[10.5rem] shrink-0 sm:w-48">
      <Link to={`/plato/${plato.id}`} className="group block rounded-2xl transition-transform duration-150 active:scale-[0.98]">
        <div className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl">
            <FotoPlato
              url={plato.foto_url}
              nombre={plato.nombre}
              categoria=""
              slug={plato.categoria_slug}
              className="size-full transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="absolute -bottom-3 right-2">
            <Sello promedio={plato.promedio} resenas={plato.n_resenas} />
          </div>
        </div>
        <h3 className="mt-2 line-clamp-2 pr-12 font-sans text-[0.95rem] leading-snug font-bold group-hover:text-vino">{plato.nombre}</h3>
        <p className="truncate text-sm text-gris">{plato.restaurante}</p>
        <p className="mt-0.5 flex items-center gap-2.5 text-sm">
          <span className="font-bold text-vinedo tabular-nums">{bs(plato.precio)}</span>
          {distancia != null ? (
            <span className="inline-flex items-center gap-0.5 text-gris">
              <Icono nombre="pin" className="size-3.5" />
              {km(distancia)}
            </span>
          ) : null}
        </p>
      </Link>
    </li>
  )
}

// Tarjeta de un local para la fila "Restaurantes" de la portada
export function TarjetaLocal({ local }) {
  return (
    <li className="w-64 shrink-0">
      <Link to={`/restaurante/${local.id}`} className="group block overflow-hidden rounded-2xl border border-linea bg-white transition-transform duration-150 active:scale-[0.98]">
        <div className="relative h-24 overflow-hidden">
          <FotoPlato url={local.foto_url} nombre={local.nombre} categoria={local.categoria} slug={local.categoria_slug} className="size-full transition-transform duration-300 group-hover:scale-105" />
          {local.abierto === null ? null : (
            <span
              className={`absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                local.abierto ? 'bg-white/95 text-vinedo' : 'bg-tinta/75 text-white'
              }`}
            >
              <span className={`size-1.5 rounded-full ${local.abierto ? 'bg-vinedo' : 'bg-white/70'}`} aria-hidden="true" />
              {local.abierto ? 'Abierto' : 'Cerrado'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 p-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-sans text-base font-bold group-hover:text-vino">{local.nombre}</h3>
            <p className="truncate text-sm text-gris">
              {local.tipo}, {local.platos} {local.platos === 1 ? 'plato' : 'platos'}
            </p>
          </div>
          <Sello promedio={local.promedio} resenas={local.resenas} />
        </div>
      </Link>
    </li>
  )
}
