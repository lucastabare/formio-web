import 'server-only'
import { configServidor } from './config'

export interface ErrorEnvelope {
  code: string
  message: string
  details?: { campo: string; mensaje: string }[]
}

export interface Envelope<T = unknown> {
  success: boolean
  data: T | null
  error: ErrorEnvelope | null
  traceId?: string
}

/** Llamada del BFF a la API interna con la API key (y el Bearer si viene). */
export async function llamarApi(ruta: string, init: RequestInit & { token?: string } = {}): Promise<Response> {
  const { apiUrl, apiKey } = configServidor()
  const { token, headers, ...resto } = init
  const encabezados = new Headers(headers)
  encabezados.set('X-Api-Key', apiKey)
  encabezados.set('Accept', 'application/json')
  if (token) encabezados.set('Authorization', `Bearer ${token}`)
  return fetch(`${apiUrl}${ruta}`, { ...resto, headers: encabezados, cache: 'no-store', redirect: 'manual' })
}

export async function leerEnvelope<T>(respuesta: Response): Promise<Envelope<T> | null> {
  const texto = await respuesta.text()
  if (!texto) return null
  try {
    return JSON.parse(texto) as Envelope<T>
  } catch {
    return null
  }
}

export function errorJson(status: number, code: string, message: string): Response {
  return Response.json({ success: false, data: null, error: { code, message, details: [] } } satisfies Envelope, { status })
}
