import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Avatar from './Avatar.jsx'
import Logo from './Logo.jsx'

const enlace = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-vino-suave text-vino' : 'text-gris hover:text-tinta'}`

// En el celular solo muestra la marca (la navegación está en la barra inferior).
// En la computadora suma los enlaces principales.
export default function Encabezado() {
  const { usuario, nombre, esRestaurante } = useAuth()
  const [conSombra, setConSombra] = useState(false)

  // Línea inferior solo cuando la página ya se desplazó
  useEffect(() => {
    const alDesplazar = () => setConSombra(window.scrollY > 4)
    alDesplazar()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => window.removeEventListener('scroll', alDesplazar)
  }, [])

  return (
    <header
      className={`no-imprimir pt-seguro sticky top-0 z-[1000] border-b bg-fondo/90 backdrop-blur-md transition-colors duration-300 ${
        conSombra ? 'border-linea' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 md:h-16">
        <Link to="/" aria-label="Antojo, ir al inicio" className="-ml-1 rounded-lg p-1">
          <Logo className="h-7 md:h-8" />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Secciones">
          <NavLink to="/" end className={enlace}>
            Buscar platos
          </NavLink>
          <NavLink to="/panel" className={enlace}>
            {esRestaurante ? 'Mi restaurante' : 'Para restaurantes'}
          </NavLink>
          {usuario ? (
            <NavLink to="/cuenta" className="ml-2 rounded-full" aria-label="Mi cuenta">
              <Avatar nombre={nombre} className="size-9 text-sm" />
            </NavLink>
          ) : (
            <Link to="/ingresar" className="boton ml-2 px-4 py-2 text-sm">
              Ingresar
            </Link>
          )}
        </nav>
        {usuario ? (
          <Link to="/cuenta" className="rounded-full md:hidden" aria-label="Mi cuenta">
            <Avatar nombre={nombre} className="size-8 text-xs" />
          </Link>
        ) : null}
      </div>
    </header>
  )
}
