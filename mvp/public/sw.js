// Service worker de Antojo.
// · La app (HTML, JS, CSS, íconos y marca) queda guardada: abre al instante y también sin conexión.
// · Los datos de platos y locales se piden primero a la red; sin conexión se muestra lo último que se vio.
// · Las fotos se sirven desde la caché y se actualizan en segundo plano.
// Al publicar cambios en este archivo, subir VERSION para descartar las cachés anteriores.
const VERSION = 'v2'
const CACHE_APP = `antojo-app-${VERSION}`
const CACHE_DATOS = `antojo-datos-${VERSION}`
const CACHE_FOTOS = `antojo-fotos-${VERSION}`
const MAX_FOTOS = 150

const ARCHIVOS_APP = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/iconos/icono-192.png',
  '/iconos/icono-512.png',
  '/iconos/apple-touch-icon.png',
  '/marca/antojo-logo-horizontal.svg',
  '/marca/antojo-isotipo.svg',
  '/marca/antojo-isotipo-blanco.svg',
  '/marca/antojo-isotipo-vino.svg',
  '/marca/antojo-patron-sellos.svg',
]

// Solo tablas públicas de lectura (nunca eventos ni códigos QR)
const TABLAS_PUBLICAS = /\/rest\/v1\/(platos_ranking|restaurantes|resenas|categorias|zonas)\b/

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE_APP).then((cache) => cache.addAll(ARCHIVOS_APP)))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      const vigentes = [CACHE_APP, CACHE_DATOS, CACHE_FOTOS]
      for (const nombre of await caches.keys()) {
        if (nombre.startsWith('antojo-') && !vigentes.includes(nombre)) await caches.delete(nombre)
      }
      await self.clients.claim()
    })(),
  )
})

// La página pide activar la versión nueva cuando la persona toca "Actualizar"
self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'ACTIVAR') self.skipWaiting()
})

self.addEventListener('fetch', (evento) => {
  const { request } = evento
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // Navegación: la red primero (siempre la última versión); sin conexión, la app guardada
  if (request.mode === 'navigate') {
    evento.respondWith(navegar(request))
    return
  }

  if (url.origin === self.location.origin) {
    // Archivos con huella en el nombre (Vite): nunca cambian, se guardan para siempre
    if (url.pathname.startsWith('/assets/')) {
      evento.respondWith(primeroCache(request, CACHE_APP))
      return
    }
    if (/\.(png|svg|webp|jpg|jpeg|woff2?)$/.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
      evento.respondWith(cacheYActualizar(request, CACHE_APP))
    }
    return
  }

  // Datos públicos de Supabase
  if (TABLAS_PUBLICAS.test(url.pathname)) {
    evento.respondWith(primeroRed(request, CACHE_DATOS))
    return
  }

  // Fotos de platos (Supabase Storage y fotos referenciales)
  if (request.destination === 'image') {
    evento.respondWith(cacheYActualizar(request, CACHE_FOTOS, MAX_FOTOS))
  }
})

async function navegar(request) {
  try {
    const respuesta = await fetch(request)
    if (respuesta.ok && new URL(request.url).pathname === '/') {
      const cache = await caches.open(CACHE_APP)
      cache.put('/', respuesta.clone())
    }
    return respuesta
  } catch {
    // Las presentaciones (public/pitch) son páginas propias; el resto es la app de una sola página
    return (await caches.match(request)) ?? (await caches.match('/')) ?? Response.error()
  }
}

async function primeroCache(request, nombreCache) {
  const guardada = await caches.match(request)
  if (guardada) return guardada
  const respuesta = await fetch(request)
  if (respuesta.ok) (await caches.open(nombreCache)).put(request, respuesta.clone())
  return respuesta
}

async function primeroRed(request, nombreCache) {
  const cache = await caches.open(nombreCache)
  try {
    const respuesta = await fetch(request)
    if (respuesta.ok) cache.put(request, respuesta.clone())
    return respuesta
  } catch (error) {
    const guardada = await cache.match(request)
    if (guardada) return guardada
    throw error
  }
}

async function cacheYActualizar(request, nombreCache, maximo) {
  const cache = await caches.open(nombreCache)
  const guardada = await cache.match(request)
  const deRed = fetch(request)
    .then(async (respuesta) => {
      if (respuesta.ok || respuesta.type === 'opaque') {
        await cache.put(request, respuesta.clone())
        if (maximo) recortar(cache, maximo)
      }
      return respuesta
    })
    .catch(() => guardada)
  return guardada ?? deRed
}

async function recortar(cache, maximo) {
  const claves = await cache.keys()
  for (const clave of claves.slice(0, Math.max(0, claves.length - maximo))) await cache.delete(clave)
}
