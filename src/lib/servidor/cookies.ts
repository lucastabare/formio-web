import 'server-only'
import type { NextResponse } from 'next/server'
import { firmarSesion, type Sesion } from '../sesion'
import { configServidor } from './config'

export const COOKIE_ACCESO = 'fm_acceso'
export const COOKIE_REFRESH = 'fm_refresh'
export const COOKIE_SESION = 'fm_sesion'

/** Respuesta de la API en login, refresh y cambiar-password. */
export interface TokensApi {
  accessToken: string
  accessTokenExpira: string
  refreshToken: string
  refreshTokenExpira: string
  usuario: { id: string; nombre: string; apellido: string; email: string; telefono?: string | null }
  roles: string[]
  debeCambiarPassword: boolean
}

const opciones = (expira: Date) => ({
  httpOnly: true,
  secure: configServidor().produccion,
  sameSite: 'lax' as const,
  path: '/',
  expires: expira,
})

/** Las fechas de la API vienen en UTC sin zona: se leen como UTC. */
export const fechaUtc = (valor: string) => new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(valor) ? valor : `${valor}Z`)

export function sesionDeTokens(tokens: TokensApi): Sesion {
  return {
    id: tokens.usuario.id,
    nombre: tokens.usuario.nombre,
    apellido: tokens.usuario.apellido,
    email: tokens.usuario.email,
    roles: tokens.roles,
    debeCambiarPassword: tokens.debeCambiarPassword,
    exp: Math.floor(fechaUtc(tokens.refreshTokenExpira).getTime() / 1000),
  }
}

export async function guardarTokens(respuesta: NextResponse, tokens: TokensApi): Promise<Sesion> {
  const sesion = sesionDeTokens(tokens)
  const refresh = fechaUtc(tokens.refreshTokenExpira)
  // La cookie del acceso dura lo mismo que el refresh: si el token venció, el BFF lo renueva.
  respuesta.cookies.set(COOKIE_ACCESO, tokens.accessToken, opciones(refresh))
  respuesta.cookies.set(COOKIE_REFRESH, tokens.refreshToken, opciones(refresh))
  respuesta.cookies.set(COOKIE_SESION, await firmarSesion(sesion, configServidor().secreto), opciones(refresh))
  return sesion
}

export function borrarCookies(respuesta: NextResponse) {
  for (const nombre of [COOKIE_ACCESO, COOKIE_REFRESH, COOKIE_SESION]) {
    respuesta.cookies.set(nombre, '', { ...opciones(new Date(0)), maxAge: 0 })
  }
}
