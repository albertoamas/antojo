import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { muestraBarraInferior } from '../lib/rutas'
import Icono from './Icono.jsx'


// Navegación principal en el celular, como en una app instalada
export default function BarraInferior() {
  const { pathname, search } = useLocation()
  const { usuario, esRestaurante } = useAuth()
  if (!muestraBarraInferior(pathname)) return null

  const buscando = pathname === '/' && new URLSearchParams(search).toString() !== ''
  const pestanas = [
    { a: '/', texto: 'Inicio', icono: 'inicio', activa: pathname === '/' && !buscando },
    { a: '/?q=', texto: 'Buscar', icono: 'buscar', activa: buscando },
    { a: '/panel', texto: esRestaurante ? 'Mi local' : 'Restaurantes', icono: 'local', activa: pathname.startsWith('/panel') },
    usuario
      ? { a: '/cuenta', texto: 'Cuenta', icono: 'persona', activa: pathname === '/cuenta' }
      : { a: '/ingresar', texto: 'Ingresar', icono: 'persona', activa: pathname === '/ingresar' },
  ]

  return (
    <nav aria-label="Navegación principal" className="no-imprimir fixed inset-x-0 bottom-0 z-[900] border-t border-linea bg-white/95 backdrop-blur-md md:hidden">
      <ul className="pb-seguro grid grid-cols-4">
        {pestanas.map((p) => (
          <li key={p.texto}>
            <Link
              to={p.a}
              aria-current={p.activa ? 'page' : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold transition-colors ${p.activa ? 'text-vino' : 'text-gris active:text-tinta'}`}
            >
              <span className={`grid h-7 w-14 place-items-center rounded-full transition-colors duration-200 ${p.activa ? 'bg-vino-suave' : ''}`}>
                <Icono nombre={p.icono} className="size-[1.35rem]" grosor={p.activa ? 2.3 : 1.9} />
              </span>
              {p.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
