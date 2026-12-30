/**
 * Único cliente HTTP del navegador. Habla solo con el BFF (/bff/api/...), desempaqueta el envelope de la API y
 * convierte los errores en ErrorApi (con los detalles por campo). Nadie llama a fetch fuera de src/lib.
 */
export interface DetalleCampo {
  campo: string
  mensaje: string
}

export class ErrorApi extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensaje: string,
    readonly detalles: DetalleCampo[] = [],
  ) {
    super(mensaje)
    this.name = 'ErrorApi'
  }
}

interface Envelope<T> {
  success: boolean
  data: T | null
  error: { code: string; message: string; details?: DetalleCampo[] } | null
}

export const BASE_BFF = '/bff/api'

type Parametros = Record<string, string | number | boolean | null | undefined | readonly (string | number)[]>

export function conParametros(ruta: string, parametros?: Parametros): string {
  if (!parametros) return ruta
  const busqueda = new URLSearchParams()
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor === undefined || valor === null || valor === '') continue
    if (Array.isArray(valor)) valor.forEach((v) => busqueda.append(clave, String(v)))
    else busqueda.set(clave, String(valor))
  }
  const texto = busqueda.toString()
  return texto ? `${ruta}?${texto}` : ruta
}

/** Al vencer la sesión (o desactivar al usuario) se vuelve al login. Reemplazable en tests. */
export const navegacion = {
  ir: (ruta: string) => {
    if (typeof window !== 'undefined') window.location.assign(ruta)
  },
  alLogin: (motivo: string) => {
    if (typeof window !== 'undefined') window.location.assign(`/login?error=${encodeURIComponent(motivo)}`)
  },
  aCambiarPassword: () => {
    if (typeof window !== 'undefined') window.location.assign('/cambiar-password')
  },
}

export async function pedir<T>(url: string, init: RequestInit = {}): Promise<T> {
  let respuesta: Response
  try {
    respuesta = await fetch(url, { credentials: 'same-origin', ...init })
  } catch {
    throw new ErrorApi(0, 'SIN_CONEXION', 'No hay conexión. Revisá tu internet y reintentá.')
  }

  const texto = await respuesta.text()
  let envelope: Envelope<T> | null = null
  try {
    envelope = texto ? (JSON.parse(texto) as Envelope<T>) : null
  } catch {
    envelope = null
  }

  if (!respuesta.ok || envelope?.success === false) {
    const error = envelope?.error
    const codigo = error?.code ?? `HTTP_${respuesta.status}`
    if (respuesta.status === 401) navegacion.alLogin(codigo === 'USUARIO_DESACTIVADO' ? 'desactivado' : 'sesion')
    if (codigo === 'DEBE_CAMBIAR_PASSWORD') navegacion.aCambiarPassword()
    throw new ErrorApi(respuesta.status, codigo, error?.message ?? 'Algo salió mal. Reintentá en un momento.', error?.details ?? [])
  }

  return (envelope?.data ?? null) as T
}

const json = (metodo: string, cuerpo?: unknown): RequestInit => ({
  method: metodo,
  headers: cuerpo === undefined ? undefined : { 'Content-Type': 'application/json' },
  body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
})

export const api = {
  get: <T>(ruta: string, parametros?: Parametros) => pedir<T>(conParametros(`${BASE_BFF}${ruta}`, parametros)),
  post: <T>(ruta: string, cuerpo?: unknown) => pedir<T>(`${BASE_BFF}${ruta}`, json('POST', cuerpo ?? {})),
  put: <T>(ruta: string, cuerpo?: unknown) => pedir<T>(`${BASE_BFF}${ruta}`, json('PUT', cuerpo ?? {})),
  delete: <T = null>(ruta: string) => pedir<T>(`${BASE_BFF}${ruta}`, { method: 'DELETE' }),
  subir: <T>(ruta: string, archivo: File, campo = 'archivo') => {
    const datos = new FormData()
    datos.append(campo, archivo)
    return pedir<T>(`${BASE_BFF}${ruta}`, { method: 'POST', body: datos })
  },
}

/** Autenticación (route handlers propios del BFF). */
export const auth = {
  login: (email: string, password: string) =>
    pedir<{ debeCambiarPassword: boolean }>('/bff/auth/login', json('POST', { email, password })),
  logout: () => pedir<null>('/bff/auth/logout', json('POST', {})),
  cambiarPassword: (passwordActual: string, passwordNueva: string) =>
    pedir<null>('/bff/auth/cambiar-password', json('POST', { passwordActual, passwordNueva })),
  /** Mi cuenta: el BFF además actualiza el nombre en la cookie de sesión. */
  yo: () => pedir<Yo>('/bff/auth/yo'),
  actualizarYo: (datos: { nombre: string; apellido: string; telefono: string | null }) => pedir<Yo>('/bff/auth/yo', json('PUT', datos)),
}

export interface Yo {
  usuario: { id: string; nombre: string; apellido: string; email: string; telefono: string | null }
  roles: string[]
  debeCambiarPassword: boolean
}

/** Reparte los detalles de un 400 por campo (para react-hook-form); el resto va como mensaje general. */
export function detallesPorCampo(error: unknown): { campos: Record<string, string>; general: string | null } {
  if (!(error instanceof ErrorApi)) return { campos: {}, general: 'Algo salió mal. Reintentá en un momento.' }
  const campos: Record<string, string> = {}
  for (const d of error.detalles) {
    const clave = d.campo ? d.campo.charAt(0).toLowerCase() + d.campo.slice(1) : ''
    if (clave && !campos[clave]) campos[clave] = d.mensaje
  }
  return { campos, general: error.detalles.length === 0 ? error.message : null }
}
