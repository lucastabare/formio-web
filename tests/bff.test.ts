// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { firmarSesion, leerSesion } from '@/lib/sesion'
import { sesionDe } from './utils/render'

const SECRETO = 's'.repeat(40)
const fetchFalso = vi.fn<typeof fetch>()

const pedido = async (metodo: string, ruta: string, cuerpo?: unknown) => {
  const cookie = await firmarSesion(sesionDe(['profe']), SECRETO)
  return new NextRequest(`http://localhost${ruta}`, {
    method: metodo,
    headers: { cookie: `fm_sesion=${cookie}; fm_acceso=acceso1; fm_refresh=refresh1`, 'Content-Type': 'application/json' },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  })
}

const envelope = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ success: status < 400, data, error: status < 400 ? null : { code: 'VALIDACION', message: 'Datos inválidos', details: [] } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

beforeEach(() => {
  vi.stubEnv('SESSION_SECRET', SECRETO)
  vi.stubEnv('FORMIO_API_KEY', 'clave-de-prueba')
  vi.stubEnv('API_INTERNAL_URL', 'http://api.test')
  fetchFalso.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('/bff/auth/yo', () => {
  it('PUT edita en la API con la API key y el Bearer, y reescribe el nombre en la cookie de sesión', async () => {
    fetchFalso.mockImplementation(async () =>
      envelope({ usuario: { id: 'u1', nombre: 'Lu', apellido: 'Pérez Gómez', email: 'lucia@formio.test', telefono: null }, roles: ['profe'], debeCambiarPassword: false }),
    )
    const { PUT } = await import('@/app/bff/auth/yo/route')
    const respuesta = await PUT(await pedido('PUT', '/bff/auth/yo', { nombre: 'Lu', apellido: 'Pérez Gómez', telefono: null }))

    expect(respuesta.status).toBe(200)
    const [url, init] = fetchFalso.mock.calls[0]
    expect(url).toBe('http://api.test/api/auth/yo')
    expect(init?.method).toBe('PUT')
    const headers = new Headers(init?.headers)
    expect(headers.get('X-Api-Key')).toBe('clave-de-prueba')
    expect(headers.get('Authorization')).toBe('Bearer acceso1')

    const sesion = await leerSesion(respuesta.cookies.get('fm_sesion')?.value, SECRETO)
    expect(sesion).toMatchObject({ id: 'u1', nombre: 'Lu', apellido: 'Pérez Gómez', roles: ['profe'] })
    expect(respuesta.cookies.get('fm_sesion')?.httpOnly).toBe(true)
  })

  it('si la API rechaza, devuelve el error y no toca la cookie', async () => {
    fetchFalso.mockImplementation(async () => envelope(null, 400))
    const { PUT } = await import('@/app/bff/auth/yo/route')
    const respuesta = await PUT(await pedido('PUT', '/bff/auth/yo', { nombre: '' }))
    expect(respuesta.status).toBe(400)
    expect(respuesta.cookies.get('fm_sesion')).toBeUndefined()
  })
})
