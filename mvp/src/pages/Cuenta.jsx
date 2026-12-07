import { Link, Navigate, useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Cargando from '../components/Cargando.jsx'
import Icono from '../components/Icono.jsx'
import { TarjetaInstalar } from '../components/InstalarApp.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { supabase } from '../lib/supabase'

function Fila({ a, icono, texto, detalle, onClick }) {
  const contenido = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fondo text-vino">
        <Icono nombre={icono} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{texto}</span>
        {detalle ? <span className="block text-sm text-gris">{detalle}</span> : null}
      </span>
      <Icono nombre="adelante" className="size-5 shrink-0 text-gris" />
    </>
  )
  const clase = 'flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left transition-colors active:bg-fondo'
  return (
    <li>
      {a ? (
        <Link to={a} className={clase}>
          {contenido}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={clase}>
          {contenido}
        </button>
      )}
    </li>
  )
}

export default function Cuenta() {
  const { usuario, nombre, cargando, esRestaurante, esAdmin } = useAuth()
  const navigate = useNavigate()
  const mostrarToast = useToast()

  if (cargando) return <Cargando />
  if (!usuario) return <Navigate to="/ingresar?volver=/cuenta" replace />

  async function salir() {
    await supabase.auth.signOut()
    mostrarToast('Cerraste sesión.')
    navigate('/')
  }

  return (
    <main className="mx-auto max-w-lg px-4 pt-6 pb-10">
      <div className="flex items-center gap-4">
        <Avatar nombre={nombre} className="size-16 text-xl" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">{nombre}</h1>
          <p className="truncate text-sm text-gris">{usuario.email}</p>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-linea overflow-hidden rounded-2xl border border-linea bg-white">
        <Fila
          a="/panel"
          icono="local"
          texto={esAdmin ? 'Todos los restaurantes' : esRestaurante ? 'Mi restaurante' : 'Registrar un restaurante'}
          detalle={esRestaurante || esAdmin ? 'Platos, reseñas, estadísticas y QR' : 'Publica tus platos gratis'}
        />
        <Fila a="/?q=" icono="buscar" texto="Buscar platos" />
        <Fila a="/pitch" icono="info" texto="Presentación del proyecto" />
      </ul>

      <TarjetaInstalar />

      <ul className="mt-6 overflow-hidden rounded-2xl border border-linea bg-white">
        <Fila icono="salir" texto="Cerrar sesión" onClick={salir} />
      </ul>
    </main>
  )
}
