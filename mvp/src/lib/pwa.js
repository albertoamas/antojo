import { useEffect, useState, useSyncExternalStore } from 'react'

// ---------- Service worker y actualizaciones ----------
// Solo en producción: en desarrollo interfiere con la recarga en vivo.
let trabajadorEnEspera = null
const oyentesActualizacion = new Set()
const avisarActualizacion = () => oyentesActualizacion.forEach((f) => f())

export function registrarServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const registro = await navigator.serviceWorker.register('/sw.js')
      const vigilar = (trabajador) => {
        trabajador?.addEventListener('statechange', () => {
          // Hay una versión nueva lista y ya existía una anterior controlando la página
          if (trabajador.state === 'installed' && navigator.serviceWorker.controller) {
            trabajadorEnEspera = trabajador
            avisarActualizacion()
          }
        })
      }
      if (registro.waiting && navigator.serviceWorker.controller) {
        trabajadorEnEspera = registro.waiting
        avisarActualizacion()
      }
      registro.addEventListener('updatefound', () => vigilar(registro.installing))
      // Al volver a la app después de un rato, se busca una versión nueva
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registro.update().catch(() => {})
      })
    } catch (e) {
      console.warn('No se registró el service worker', e)
    }
  })

  let recargando = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recargando) return
    recargando = true
    window.location.reload()
  })
}

export function useActualizacion() {
  const hay = useSyncExternalStore(
    (f) => {
      oyentesActualizacion.add(f)
      return () => oyentesActualizacion.delete(f)
    },
    () => trabajadorEnEspera !== null,
    () => false,
  )
  return {
    hay,
    actualizar: () => trabajadorEnEspera?.postMessage({ tipo: 'ACTIVAR' }),
  }
}

// ---------- Conexión ----------
export function useEnLinea() {
  return useSyncExternalStore(
    (f) => {
      window.addEventListener('online', f)
      window.addEventListener('offline', f)
      return () => {
        window.removeEventListener('online', f)
        window.removeEventListener('offline', f)
      }
    },
    () => navigator.onLine,
    () => true,
  )
}

// ---------- Instalación ----------
// El navegador avisa una sola vez que la app se puede instalar: se guarda el aviso aquí
let avisoGuardado = null
const oyentes = new Set()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    avisoGuardado = e
    oyentes.forEach((f) => f())
  })
  window.addEventListener('appinstalled', () => {
    avisoGuardado = null
    oyentes.forEach((f) => f())
  })
}

const esIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const yaInstalada = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

// Estado de instalación: "nativa" (Android y computadora), "ios" (instrucciones manuales) o null
export function useInstalacion() {
  const [, forzar] = useState(0)
  useEffect(() => {
    const f = () => forzar((n) => n + 1)
    oyentes.add(f)
    return () => oyentes.delete(f)
  }, [])

  if (yaInstalada()) return { modo: null }
  if (avisoGuardado) {
    return {
      modo: 'nativa',
      instalar: async () => {
        const aviso = avisoGuardado
        avisoGuardado = null
        await aviso.prompt()
        oyentes.forEach((f) => f())
      },
    }
  }
  if (esIos()) return { modo: 'ios' }
  return { modo: null }
}
