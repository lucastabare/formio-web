/**
 * Cookie de sesión firmada (HMAC-SHA256 con SESSION_SECRET): `base64url(json).base64url(firma)`. La leen el
 * middleware (edge) y los route handlers (node) sin llamar a la API. Usa Web Crypto, disponible en los dos.
 */
export interface Sesion {
  id: string
  nombre: string
  apellido: string
  email: string
  roles: string[]
  debeCambiarPassword: boolean
  /** Vencimiento (epoch en segundos): el del refresh token. */
  exp: number
}

const codificador = new TextEncoder()

function aBase64Url(bytes: Uint8Array): string {
  let binario = ''
  bytes.forEach((b) => {
    binario += String.fromCharCode(b)
  })
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function deBase64Url(texto: string): Uint8Array {
  const normal = texto.replace(/-/g, '+').replace(/_/g, '/')
  const binario = atob(normal + '='.repeat((4 - (normal.length % 4)) % 4))
  return Uint8Array.from(binario, (c) => c.charCodeAt(0))
}

async function clave(secreto: string): Promise<CryptoKey> {
  if (!secreto || secreto.length < 32) {
    throw new Error('SESSION_SECRET tiene que tener al menos 32 caracteres.')
  }
  return crypto.subtle.importKey('raw', codificador.encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

export async function firmarSesion(sesion: Sesion, secreto: string): Promise<string> {
  const cuerpo = aBase64Url(codificador.encode(JSON.stringify(sesion)))
  const firma = await crypto.subtle.sign('HMAC', await clave(secreto), codificador.encode(cuerpo))
  return `${cuerpo}.${aBase64Url(new Uint8Array(firma))}`
}

/** La sesión si la firma es válida y no venció; si no, null. */
export async function leerSesion(token: string | undefined, secreto: string, ahora = Date.now()): Promise<Sesion | null> {
  if (!token) return null
  const [cuerpo, firma, ...resto] = token.split('.')
  if (!cuerpo || !firma || resto.length > 0) return null
  try {
    const firmaBytes = deBase64Url(firma)
    const valida = await crypto.subtle.verify(
      'HMAC',
      await clave(secreto),
      firmaBytes.buffer.slice(firmaBytes.byteOffset, firmaBytes.byteOffset + firmaBytes.byteLength) as ArrayBuffer,
      codificador.encode(cuerpo),
    )
    if (!valida) return null
    const sesion = JSON.parse(new TextDecoder().decode(deBase64Url(cuerpo))) as Sesion
    return sesion.exp * 1000 > ahora ? sesion : null
  } catch {
    return null
  }
}
