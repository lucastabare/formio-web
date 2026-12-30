import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormLogin, destinoSeguro } from '@/components/auth/FormLogin'
import { FormCambioPassword } from '@/components/auth/FormCambioPassword'
import { esquemaCambioPassword } from '@/lib/password'
import { navegacion } from '@/lib/cliente'
import { MENSAJE_SOLO_ALUMNO } from '@/lib/roles'
import { falla, ok, renderConTema } from './utils/render'

const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchFalso.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
  vi.spyOn(navegacion, 'ir').mockImplementation(() => undefined)
  vi.spyOn(navegacion, 'alLogin').mockImplementation(() => undefined)
})

describe('login', () => {
  it('valida el email y la contraseña antes de llamar', async () => {
    renderConTema(<FormLogin />, { sesion: null })
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText('Ingresá tu email.')).toBeInTheDocument()
    expect(screen.getByText('Ingresá tu contraseña.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Email'), 'no-es-email')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText('Ingresá un email válido.')).toBeInTheDocument()
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('muestra u oculta la contraseña', async () => {
    renderConTema(<FormLogin />, { sesion: null })
    const campo = screen.getByLabelText('Contraseña')
    expect(campo).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(campo).toHaveAttribute('type', 'text')
  })

  it('con debeCambiarPassword va a /cambiar-password', async () => {
    fetchFalso.mockImplementation(async () => ok({ debeCambiarPassword: true }))
    renderConTema(<FormLogin volver="/alumnos" />, { sesion: null })
    await userEvent.type(screen.getByLabelText('Email'), 'profe@formio.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Temporal123')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    await waitFor(() => expect(navegacion.ir).toHaveBeenCalledWith('/cambiar-password'))
    expect(fetchFalso.mock.calls[0][0]).toBe('/bff/auth/login')
  })

  it('sin cambio pendiente vuelve a la ruta pedida', async () => {
    fetchFalso.mockImplementation(async () => ok({ debeCambiarPassword: false }))
    renderConTema(<FormLogin volver="/alumnos" />, { sesion: null })
    await userEvent.type(screen.getByLabelText('Email'), 'profe@formio.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave1234')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    await waitFor(() => expect(navegacion.ir).toHaveBeenCalledWith('/alumnos'))
  })

  it('un alumno ve el aviso de que la web no es para él', async () => {
    fetchFalso.mockImplementation(async () => falla(403, 'SOLO_ALUMNO', MENSAJE_SOLO_ALUMNO))
    renderConTema(<FormLogin />, { sesion: null })
    await userEvent.type(screen.getByLabelText('Email'), 'alumno@formio.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave1234')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText(MENSAJE_SOLO_ALUMNO)).toBeInTheDocument()
    expect(navegacion.ir).not.toHaveBeenCalled()
  })

  it('el aviso de solo-alumno también llega por la URL', () => {
    renderConTema(<FormLogin error="solo-alumno" />, { sesion: null })
    expect(screen.getByText(MENSAJE_SOLO_ALUMNO)).toBeInTheDocument()
  })

  it('no redirige a otro sitio con ?volver=', () => {
    expect(destinoSeguro('//evil.com')).toBe('/')
    expect(destinoSeguro('https://evil.com')).toBe('/')
    expect(destinoSeguro('/login')).toBe('/')
    expect(destinoSeguro('/alumnos/1')).toBe('/alumnos/1')
  })
})

describe('cambio de contraseña', () => {
  it('el esquema aplica las mismas reglas que la API', () => {
    const base = { passwordActual: 'Temporal1', passwordNueva: 'nueva1234', confirmacion: 'nueva1234' }
    expect(esquemaCambioPassword.safeParse(base).success).toBe(true)
    expect(esquemaCambioPassword.safeParse({ ...base, passwordNueva: 'abc12', confirmacion: 'abc12' }).success).toBe(false)
    expect(esquemaCambioPassword.safeParse({ ...base, passwordNueva: 'solamenteletras', confirmacion: 'solamenteletras' }).success).toBe(false)
    expect(esquemaCambioPassword.safeParse({ ...base, passwordNueva: '12345678', confirmacion: '12345678' }).success).toBe(false)
    expect(esquemaCambioPassword.safeParse({ ...base, confirmacion: 'otra1234' }).success).toBe(false)
    expect(esquemaCambioPassword.safeParse({ ...base, passwordNueva: 'Temporal1', confirmacion: 'Temporal1' }).success).toBe(false)
  })

  it('muestra las reglas en vivo y guarda', async () => {
    fetchFalso.mockImplementation(async () => ok(null))
    const alTerminar = vi.fn()
    renderConTema(<FormCambioPassword alTerminar={alTerminar} />)
    const reglas = screen.getByRole('list', { name: 'Requisitos de la contraseña' })
    expect(reglas.querySelectorAll('[data-cumple="true"]')).toHaveLength(0)
    await userEvent.type(screen.getByLabelText('Contraseña nueva'), 'abc1')
    expect(reglas.querySelectorAll('[data-cumple="true"]')).toHaveLength(2)
    await userEvent.type(screen.getByLabelText('Contraseña nueva'), '2345')
    expect(reglas.querySelectorAll('[data-cumple="true"]')).toHaveLength(3)
    await userEvent.type(screen.getByLabelText('Contraseña actual o temporal'), 'Temporal99')
    await userEvent.type(screen.getByLabelText('Repetí la contraseña nueva'), 'abc12345')
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    await waitFor(() => expect(alTerminar).toHaveBeenCalled())
    const [url, init] = fetchFalso.mock.calls[0]
    expect(url).toBe('/bff/auth/cambiar-password')
    expect(JSON.parse(String(init?.body))).toEqual({ passwordActual: 'Temporal99', passwordNueva: 'abc12345' })
  })

  it('muestra el error de la API en el campo', async () => {
    fetchFalso.mockImplementation(async () => falla(400, 'VALIDACION', 'Datos inválidos', [{ campo: 'PasswordActual', mensaje: 'La contraseña actual no es correcta.' }]))
    renderConTema(<FormCambioPassword alTerminar={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Contraseña actual o temporal'), 'mala')
    await userEvent.type(screen.getByLabelText('Contraseña nueva'), 'abc12345')
    await userEvent.type(screen.getByLabelText('Repetí la contraseña nueva'), 'abc12345')
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    expect(await screen.findByText('La contraseña actual no es correcta.')).toBeInTheDocument()
  })
})
