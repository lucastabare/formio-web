import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MiCuenta, esquemaMiCuenta } from '@/components/cuenta/MiCuenta'
import { FormProfe } from '@/components/profes/FormProfe'
import { ListaProfes, parametrosProfes } from '@/components/profes/ListaProfes'
import { URL_DESCARGA_APP, URL_WEB } from '@/lib/mensajes'
import { alumno } from './utils/datos'
import { falla, ok, renderConTema, sesionDe } from './utils/render'
import { ListaAlumnos } from '@/components/alumnos/ListaAlumnos'
import { router, ubicacion } from './setup'

const fetchFalso = vi.fn<typeof fetch>()
const admin = sesionDe(['admin', 'alumno'])

const profe = (extra = {}) => alumno({ id: 'p1', nombre: 'Martín', apellido: 'Sosa', email: 'martin@formio.test', roles: ['profe'], profe: null, plan: null, cantidadAlumnos: 7, ...extra })

beforeEach(() => {
  fetchFalso.mockReset()
  router.push.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

describe('profes', () => {
  it('lista los profes con la cantidad de alumnos y lleva a sus alumnos', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async () => ok({ items: [profe()], total: 1, pagina: 1, tamanio: 25 }))
    renderConTema(<ListaProfes />, { sesion: admin })
    expect(await screen.findByText('Martín Sosa')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    const url = new URL(String(fetchFalso.mock.calls[0][0]), 'http://localhost')
    expect(url.pathname).toBe('/bff/api/usuarios')
    expect(url.searchParams.get('rol')).toBe('profe')
    expect(url.searchParams.get('estado')).toBe('activo')

    await usuario.click(screen.getByRole('button', { name: 'Acciones de Martín Sosa' }))
    expect(screen.getByRole('menuitem', { name: 'Desactivar' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Reasignar profe' })).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('menuitem', { name: 'Ver sus alumnos' }))
    expect(router.push).toHaveBeenCalledWith('/alumnos?profeId=p1')
  })

  it('"Ver sus alumnos" abre /alumnos filtrado por ese profe (solo para el admin)', async () => {
    ubicacion.params = new URLSearchParams('profeId=p1')
    try {
      fetchFalso.mockImplementation(async () => ok({ items: [], total: 0, pagina: 1, tamanio: 25 }))
      renderConTema(<ListaAlumnos />, { sesion: admin })
      await waitFor(() => {
        const urls = fetchFalso.mock.calls.map(([u]) => new URL(String(u), 'http://localhost'))
        expect(urls.some((u) => u.searchParams.get('rol') === 'alumno' && u.searchParams.get('profeId') === 'p1')).toBe(true)
      })
    } finally {
      ubicacion.params = new URLSearchParams()
    }
  })

  it('arma los parámetros del listado', () => {
    expect(parametrosProfes({ buscar: ' ma ', estado: 'todos', pagina: 1, tamanio: 50, orden: [{ field: 'fechaAlta', sort: 'desc' }] })).toEqual({
      rol: 'profe',
      buscar: 'ma',
      estado: undefined,
      pagina: 2,
      tamanio: 50,
      orden: 'alta',
      direccion: 'desc',
    })
  })

  it('el alta muestra la temporal una vez, con el mensaje que lleva el link de la web', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async () => ok({ usuario: profe({ cantidadAlumnos: 0 }), passwordTemporal: 'Kx7mPq2RtWzA', plan: null }, 201))
    renderConTema(<FormProfe />, { sesion: admin })
    await usuario.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Martín')
    await usuario.type(screen.getByRole('textbox', { name: 'Apellido' }), 'Sosa')
    await usuario.type(screen.getByRole('textbox', { name: 'Email' }), 'martin@formio.test')
    await usuario.click(screen.getByRole('button', { name: 'Crear profe' }))

    const modal = await screen.findByRole('dialog')
    expect(within(modal).getByText('Kx7mPq2RtWzA')).toBeInTheDocument()
    const mensaje = within(modal).getByTestId('mensaje-whatsapp').textContent ?? ''
    expect(mensaje).toContain(URL_WEB)
    expect(mensaje).not.toContain(URL_DESCARGA_APP)
    expect(mensaje).toContain('martin@formio.test')
    const [url, init] = fetchFalso.mock.calls[0]
    expect(url).toBe('/bff/api/usuarios/profes')
    expect(JSON.parse(String(init?.body))).toEqual({ nombre: 'Martín', apellido: 'Sosa', email: 'martin@formio.test', telefono: null })

    await usuario.click(within(modal).getByRole('button', { name: 'Listo, ya lo guardé' }))
    expect(router.push).toHaveBeenCalledWith('/profes')
  })

  it('valida antes de mandar y muestra los errores de la API en su campo', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async () => falla(409, 'EMAIL_DUPLICADO', 'Ya existe', [{ campo: 'Email', mensaje: 'Ya hay un usuario con ese email.' }]))
    renderConTema(<FormProfe />, { sesion: admin })
    await usuario.click(screen.getByRole('button', { name: 'Crear profe' }))
    expect(await screen.findByText('Completá el nombre.')).toBeInTheDocument()
    expect(fetchFalso).not.toHaveBeenCalled()

    await usuario.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Ana')
    await usuario.type(screen.getByRole('textbox', { name: 'Apellido' }), 'Ruiz')
    await usuario.type(screen.getByRole('textbox', { name: 'Email' }), 'ana@formio.test')
    await usuario.click(screen.getByRole('button', { name: 'Crear profe' }))
    expect(await screen.findByText('Ya hay un usuario con ese email.')).toBeInTheDocument()
  })
})

describe('mi cuenta', () => {
  const yo = (extra = {}) => ({ usuario: { id: 'u1', nombre: 'Lucía', apellido: 'Pérez', email: 'lucia@formio.test', telefono: null, ...extra }, roles: ['admin', 'alumno'], debeCambiarPassword: false })

  it('edita nombre y teléfono, y actualiza el nombre de la sesión', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (_url, init) => (init?.method === 'PUT' ? ok(yo({ nombre: 'Lu', telefono: '+54 351 555' })) : ok(yo())))
    const { store } = renderConTema(<MiCuenta />, { sesion: admin })
    const nombre = await screen.findByRole('textbox', { name: 'Nombre' })
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeDisabled()
    expect(within(screen.getByLabelText('Roles')).getByText('Admin')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Guardar' })[0]).toBeDisabled()

    await usuario.clear(nombre)
    await usuario.type(nombre, 'Lu')
    await usuario.type(screen.getByRole('textbox', { name: 'Teléfono' }), '+54 351 555')
    await usuario.click(screen.getAllByRole('button', { name: 'Guardar' })[0])

    await waitFor(() => expect(store.getState().sesion.usuario?.nombre).toBe('Lu'))
    const [url, init] = fetchFalso.mock.calls.find(([, i]) => i?.method === 'PUT')!
    expect(url).toBe('/bff/auth/yo')
    expect(JSON.parse(String(init?.body))).toEqual({ nombre: 'Lu', apellido: 'Pérez', telefono: '+54 351 555' })
  })

  it('cambia la contraseña con las mismas reglas', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) => (String(url) === '/bff/auth/cambiar-password' ? ok(null) : ok(yo())))
    renderConTema(<MiCuenta />, { sesion: admin })
    await usuario.type(screen.getByLabelText('Contraseña actual o temporal'), 'vieja1234')
    await usuario.type(screen.getByLabelText('Contraseña nueva'), 'corta')
    await usuario.type(screen.getByLabelText('Repetí la contraseña nueva'), 'corta')
    await usuario.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    expect(fetchFalso.mock.calls.some(([u]) => String(u) === '/bff/auth/cambiar-password')).toBe(false)

    await usuario.clear(screen.getByLabelText('Contraseña nueva'))
    await usuario.type(screen.getByLabelText('Contraseña nueva'), 'nueva12345')
    await usuario.clear(screen.getByLabelText('Repetí la contraseña nueva'))
    await usuario.type(screen.getByLabelText('Repetí la contraseña nueva'), 'nueva12345')
    await usuario.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
    await waitFor(() => expect(fetchFalso.mock.calls.some(([u]) => String(u) === '/bff/auth/cambiar-password')).toBe(true))
  })

  it('el esquema no incluye el email', () => {
    expect(esquemaMiCuenta.safeParse({ nombre: 'A', apellido: 'B', telefono: '' }).success).toBe(true)
    expect(esquemaMiCuenta.safeParse({ nombre: '', apellido: 'B', telefono: '' }).success).toBe(false)
  })
})
