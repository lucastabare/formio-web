import 'server-only'

/** Variables del servidor (nunca llegan al navegador). */
export function configServidor() {
  const apiUrl = process.env.API_INTERNAL_URL ?? 'http://formio-api:8080'
  const apiKey = process.env.FORMIO_API_KEY ?? ''
  const secreto = process.env.SESSION_SECRET ?? ''
  return { apiUrl: apiUrl.replace(/\/+$/, ''), apiKey, secreto, produccion: process.env.NODE_ENV === 'production' }
}
