import type { Sesion } from './sesion'
import { esAdmin, puedeEntrarWeb } from './roles'

export const RUTA_LOGIN = '/login'
export const RUTA_CAMBIAR_PASSWORD = '/cambiar-password'

/** Rutas que solo ve el admin (un profe vuelve al dashboard). */
export const RUTAS_SOLO_ADMIN = ['/profes']

const coincide = (ruta: string, base: string) => ruta === base || ruta.startsWith(`${base}/`)

/**
 * A dónde redirige el middleware (o null si deja pasar). Sin sesión → login; debe cambiar la contraseña →
 * /cambiar-password; sin rol admin ni profe → login con aviso; ruta de admin para un profe → dashboard.
 */
export function redireccion(ruta: string, sesion: Sesion | null): string | null {
  const enLogin = coincide(ruta, RUTA_LOGIN)
  if (!sesion) {
    return enLogin ? null : `${RUTA_LOGIN}${ruta === '/' ? '' : `?volver=${encodeURIComponent(ruta)}`}`
  }

  if (!puedeEntrarWeb(sesion.roles)) {
    return enLogin ? null : `${RUTA_LOGIN}?error=solo-alumno`
  }

  if (sesion.debeCambiarPassword) {
    return coincide(ruta, RUTA_CAMBIAR_PASSWORD) ? null : RUTA_CAMBIAR_PASSWORD
  }

  if (enLogin || coincide(ruta, RUTA_CAMBIAR_PASSWORD)) {
    return '/'
  }

  if (!esAdmin(sesion.roles) && RUTAS_SOLO_ADMIN.some((base) => coincide(ruta, base))) {
    return '/'
  }

  return null
}

/** Llamadas a la API que el BFF corta para quien no es admin (la API también las rechaza). */
export function esLlamadaSoloAdmin(metodo: string, rutaApi: string, busqueda: URLSearchParams): boolean {
  const ruta = rutaApi.replace(/\/+$/, '').toLowerCase()
  if (ruta.startsWith('/api/admin/')) return true
  if (metodo === 'POST' && ruta === '/api/usuarios/profes') return true
  if (metodo === 'PUT' && /^\/api\/usuarios\/[^/]+\/profe$/.test(ruta)) return true
  if (metodo === 'GET' && ruta === '/api/usuarios' && busqueda.get('rol')?.toLowerCase() === 'profe') return true
  return false
}
