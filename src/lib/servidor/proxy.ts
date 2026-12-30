import 'server-only'
import { NextResponse, type NextRequest } from 'next/server'
import { firmarSesion, leerSesion, type Sesion } from '../sesion'
import { llamarApi, leerEnvelope, type Envelope } from './api'
import { configServidor } from './config'
import { borrarCookies, COOKIE_ACCESO, COOKIE_REFRESH, COOKIE_SESION, guardarTokens, type TokensApi } from './cookies'

export async function sesionDe(req: NextRequest): Promise<Sesion | null> {
  return leerSesion(req.cookies.get(COOKIE_SESION)?.value, configServidor().secreto)
}

async function codigoDe(respuesta: Response): Promise<string | null> {
  const envelope = await leerEnvelope(respuesta.clone())
  return envelope?.error?.code ?? null
}

async function renovar(refresh: string): Promise<TokensApi | null> {
  const respuesta = await llamarApi('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refresh }),
  })
  if (!respuesta.ok) return null
  return (await leerEnvelope<TokensApi>(respuesta))?.data ?? null
}

/**
 * Llama a la API con el access token de la cookie. Ante un 401 (salvo usuario desactivado) renueva el access con el
 * refresh una sola vez y reintenta. Devuelve la respuesta para el navegador, con las cookies nuevas si renovó o
 * borradas si la sesión ya no sirve.
 */
export async function enviarConSesion(req: NextRequest, ruta: string, init: RequestInit = {}): Promise<NextResponse> {
  const acceso = req.cookies.get(COOKIE_ACCESO)?.value
  const refresh = req.cookies.get(COOKIE_REFRESH)?.value
  let respuesta = acceso ? await llamarApi(ruta, { ...init, token: acceso }) : null
  let tokens: TokensApi | null = null

  if (!respuesta || respuesta.status === 401) {
    const codigo = respuesta ? await codigoDe(respuesta) : null
    if (codigo !== 'USUARIO_DESACTIVADO' && refresh) {
      tokens = await renovar(refresh)
      if (tokens) {
        respuesta = await llamarApi(ruta, { ...init, token: tokens.accessToken })
      }
    }
  }

  if (!respuesta || (respuesta.status === 401 && !tokens)) {
    const codigo = respuesta ? await codigoDe(respuesta) : null
    const salida = NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: codigo === 'USUARIO_DESACTIVADO' ? codigo : 'SESION_VENCIDA',
          message: codigo === 'USUARIO_DESACTIVADO' ? 'Tu usuario está desactivado.' : 'Tu sesión venció. Volvé a entrar.',
          details: [],
        },
      } satisfies Envelope,
      { status: 401 },
    )
    borrarCookies(salida)
    return salida
  }

  const salida = new NextResponse(await respuesta.arrayBuffer(), {
    status: respuesta.status,
    headers: { 'Content-Type': respuesta.headers.get('Content-Type') ?? 'application/json' },
  })
  if (tokens) {
    await guardarTokens(salida, tokens)
  }

  // Si un admin le reseteó la contraseña, la cookie de sesión pasa a pedir el cambio (el middleware redirige).
  if (respuesta.status === 403 && (await codigoDe(respuesta.clone())) === 'DEBE_CAMBIAR_PASSWORD') {
    await actualizarSesion(req, salida, { debeCambiarPassword: true })
  }

  return salida
}

/**
 * Reescribe la cookie de sesión firmada con algunos datos cambiados (nombre tras editar Mi cuenta, o el pedido de cambio
 * de contraseña). Parte de la cookie que ya puso la respuesta, si renovó tokens, o de la del pedido.
 */
export async function actualizarSesion(req: NextRequest, salida: NextResponse, cambios: Partial<Omit<Sesion, 'exp' | 'id'>>) {
  const { secreto, produccion } = configServidor()
  const sesion = (await leerSesion(salida.cookies.get(COOKIE_SESION)?.value, secreto)) ?? (await sesionDe(req))
  if (!sesion) return
  const nueva = { ...sesion, ...cambios }
  if (JSON.stringify(nueva) === JSON.stringify(sesion)) return
  salida.cookies.set(COOKIE_SESION, await firmarSesion(nueva, secreto), {
    httpOnly: true,
    secure: produccion,
    sameSite: 'lax',
    path: '/',
    expires: new Date(sesion.exp * 1000),
  })
}

export { COOKIE_REFRESH }
