import { Link } from 'react-router-dom'
import { BotonInstalar } from './InstalarApp.jsx'
import Logo from './Logo.jsx'

// Solo en la computadora: en el celular la navegación vive en la barra inferior
export default function Pie() {
  return (
    <footer className="no-imprimir mt-12 hidden border-t border-linea md:block">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8">
        <div className="flex flex-col gap-1.5">
          <Logo className="h-6" />
          <p className="text-sm text-gris">Busca el plato, no el restaurante. Hecho en Tarija.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-gris" aria-label="Pie de página">
          <Link to="/" className="hover:text-vino">
            Buscar platos
          </Link>
          <Link to="/panel" className="hover:text-vino">
            Para restaurantes
          </Link>
          <Link to="/pitch" className="hover:text-vino">
            Presentación
          </Link>
          <BotonInstalar />
        </nav>
      </div>
    </footer>
  )
}
