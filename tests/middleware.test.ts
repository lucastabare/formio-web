// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import { esLlamadaSoloAdmin, redireccion } from '@/lib/rutas'
import { firmarSesion, leerSesion } from '@/lib/sesion'
import { sesionDe } from './utils/render'

const SECRETO = 'x'.repeat(40)

describe('redireccion del middleware', () => {
  it('sin sesión manda al login (con volver) salvo en /login', () => {
    expect(redireccion('/', null)).toBe('/login')
    expect(redireccion('/alumnos/1', null)).toBe('/login?volver=%2Falumnos%2F1')
    expect(redireccion('/login', null)).toBeNull()
    expect(redireccion('/cambiar-password', null)).toBe('/login?volver=%2Fcambiar-password')
  })

  it('un usuario que solo es alumno no entra', () => {
    const alumno = sesionDe(['alumno'])
    expect(redireccion('/', alumno)).toBe('/login?error=solo-alumno')
    expect(redireccion('/plantillas', alumno)).toBe('/login?error=solo-alumno')
    expect(redireccion('/login', alumno)).toBeNull()
  })

  it('con debeCambiarPassword solo deja /cambiar-password', () => {
    const profe = sesionDe(['profe'], { debeCambiarPassword: true })
    expect(redireccion('/', profe)).toBe('/cambiar-password')
    expect(redireccion('/alumnos', profe)).toBe('/cambiar-password')
    expect(redireccion('/login', profe)).toBe('/cambiar-password')
    expect(redireccion('/cambiar-password', profe)).toBeNull()
  })

  it('con sesión, login y cambiar-password vuelven al dashboard', () => {
    const profe = sesionDe(['profe'])
    expect(redireccion('/login', profe)).toBe('/')
    expect(redireccion('/cambiar-password', profe)).toBe('/')
    expect(redireccion('/alumnos', profe)).toBeNull()
  })

  it('las rutas de admin rebotan a un profe y dejan pasar al admin', () => {
    expect(redireccion('/profes', sesionDe(['profe']))).toBe('/')
    expect(redireccion('/profes/abc', sesionDe(['profe']))).toBe('/')
    expect(redireccion('/profesionales', sesionDe(['profe']))).toBeNull()
    expect(redireccion('/profes', sesionDe(['admin', 'alumno']))).toBeNull()
  })
})

describe('middleware (edge)', () => {
  it('lee la cookie firmada y redirige según el rol', async () => {
    process.env.SESSION_SECRET = SECRETO
    const { middleware } = await import('@/middleware')
    const cookie = await firmarSesion(sesionDe(['alumno']), SECRETO)
    const req = new NextRequest('https://formio.test/alumnos', { headers: { cookie: `fm_sesion=${cookie}` } })
    const respuesta = await middleware(req)
    expect(respuesta.headers.get('location')).toBe('https://formio.test/login?error=solo-alumno')

    const sinCookie = await middleware(new NextRequest('https://formio.test/plantillas'))
    expect(sinCookie.headers.get('location')).toBe('https://formio.test/login?volver=%2Fplantillas')

    const falsificada = `${cookie.split('.')[0]}.firma-falsa`
    const conFalsa = await middleware(new NextRequest('https://formio.test/', { headers: { cookie: `fm_sesion=${falsificada}` } }))
    expect(conFalsa.headers.get('location')).toBe('https://formio.test/login')

    const profe = await firmarSesion(sesionDe(['profe']), SECRETO)
    const pasa = await middleware(new NextRequest('https://formio.test/alumnos', { headers: { cookie: `fm_sesion=${profe}` } }))
    expect(pasa.headers.get('location')).toBeNull()
  })
})

describe('sesión firmada', () => {
  it('rechaza firmas alteradas y sesiones vencidas', async () => {
    const sesion = sesionDe(['profe'])
    const token = await firmarSesion(sesion, SECRETO)
    expect(await leerSesion(token, SECRETO)).toEqual(sesion)
    expect(await leerSesion(token, 'y'.repeat(40))).toBeNull()
    const [cuerpo, firma] = token.split('.')
    const alterado = btoa(JSON.stringify({ ...sesion, roles: ['admin'] })).replace(/=+$/, '')
    expect(await leerSesion(`${alterado}.${firma}`, SECRETO)).toBeNull()
    expect(await leerSesion(`${cuerpo}.${firma}`, SECRETO, (sesion.exp + 1) * 1000)).toBeNull()
  })
})

describe('bloqueo de llamadas de admin en el BFF', () => {
  const q = (texto = '') => new URLSearchParams(texto)
  it('corta las llamadas solo de admin', () => {
    expect(esLlamadaSoloAdmin('POST', '/api/usuarios/profes', q())).toBe(true)
    expect(esLlamadaSoloAdmin('PUT', '/api/usuarios/123/profe', q())).toBe(true)
    expect(esLlamadaSoloAdmin('GET', '/api/usuarios', q('rol=profe'))).toBe(true)
    expect(esLlamadaSoloAdmin('POST', '/api/admin/plan/vincular-catalogo', q())).toBe(true)
  })
  it('deja pasar las de profe', () => {
    expect(esLlamadaSoloAdmin('POST', '/api/usuarios/alumnos', q())).toBe(false)
    expect(esLlamadaSoloAdmin('GET', '/api/usuarios', q('rol=alumno'))).toBe(false)
    expect(esLlamadaSoloAdmin('PUT', '/api/usuarios/123', q())).toBe(false)
  })
})
