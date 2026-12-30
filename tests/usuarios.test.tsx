import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ModalPasswordTemporal } from '@/components/usuarios/ModalPasswordTemporal'
import { FormAlumno, cuerpoAltaAlumno } from '@/components/alumnos/FormAlumno'
import { esquemaAltaAlumno, esquemaDatosPersona } from '@/components/usuarios/esquemas'
import { mensajeAlumno, mensajeProfe } from '@/lib/mensajes'
import { proximoLunes } from '@/lib/fechas'
import { alumno } from './utils/datos'
import { falla, ok, renderConTema, sesionDe } from './utils/render'
import { router } from './setup'

const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchFalso.mockReset()
  router.push.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

describe('mensajes de WhatsApp', () => {
  it('el del alumno lleva el link de descarga de la app', () => {
    expect(mensajeAlumno({ nombre: 'Martina', email: 'martina@formio.test', temporal: 'Ab3dEf7hJk9m' })).toBe(
      'Hola Martina! Ya tenés tu acceso a Formio. Descargá la app acá https://formio.canchayasoft.com/descargar y entrá con martina@formio.test y la contraseña Ab3dEf7hJk9m. La primera vez te va a pedir que la cambies.',
    )
  })

  it('el del profe lleva el link de la web, no el de la app', () => {
    const texto = mensajeProfe({ nombre: 'Lucía', email: 'lucia@formio.test', temporal: 'Xy3dEf7hJk9m' })
    expect(texto).toContain('https://formio.canchayasoft.com ')
    expect(texto).not.toContain('/descargar')
    expect(texto).toContain('lucia@formio.test')
    expect(texto).toContain('Xy3dEf7hJk9m')
  })
})

describe('modal de contraseña temporal', () => {
  it('muestra la contraseña y el mensaje, y copia cada uno', async () => {
    const usuario = userEvent.setup()
    const escribir = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const alCerrar = vi.fn()
    renderConTema(
      <ModalPasswordTemporal
        datos={{ nombre: 'Martina', email: 'martina@formio.test', passwordTemporal: 'Ab3dEf7hJk9m', tipo: 'alumno', nuevo: true }}
        alCerrar={alCerrar}
      />,
    )
    expect(screen.getByRole('dialog', { name: 'Alumno creado' })).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña temporal')).toHaveTextContent('Ab3dEf7hJk9m')
    expect(screen.getByText(/se muestra una sola vez/)).toBeInTheDocument()
    const mensaje = mensajeAlumno({ nombre: 'Martina', email: 'martina@formio.test', temporal: 'Ab3dEf7hJk9m' })
    expect(screen.getByTestId('mensaje-whatsapp')).toHaveTextContent(mensaje)

    await usuario.click(screen.getByRole('button', { name: 'Copiar contraseña' }))
    expect(escribir).toHaveBeenLastCalledWith('Ab3dEf7hJk9m')
    await usuario.click(screen.getByRole('button', { name: 'Copiar mensaje' }))
    expect(escribir).toHaveBeenLastCalledWith(mensaje)

    await usuario.keyboard('{Escape}')
    expect(alCerrar).not.toHaveBeenCalled()
    await usuario.click(screen.getByRole('button', { name: 'Listo, ya lo guardé' }))
    expect(alCerrar).toHaveBeenCalled()
  })

  it('para un profe usa el mensaje con el link de la web', () => {
    renderConTema(
      <ModalPasswordTemporal datos={{ nombre: 'Lucía', email: 'lucia@formio.test', passwordTemporal: 'Xy3dEf7hJk9m', tipo: 'profe', nuevo: false }} alCerrar={vi.fn()} />,
    )
    expect(screen.getByRole('dialog', { name: 'Contraseña reseteada' })).toBeInTheDocument()
    expect(screen.getByTestId('mensaje-whatsapp')).toHaveTextContent('Entrá acá https://formio.canchayasoft.com con lucia@formio.test')
  })
})

describe('validaciones de alta y edición', () => {
  const base = { nombre: 'Martina', apellido: 'Gómez', email: 'martina@formio.test', telefono: '' }
  it('nombre, apellido y email obligatorios; teléfono opcional con formato', () => {
    expect(esquemaDatosPersona.safeParse(base).success).toBe(true)
    expect(esquemaDatosPersona.safeParse({ ...base, nombre: ' ' }).success).toBe(false)
    expect(esquemaDatosPersona.safeParse({ ...base, email: 'martina' }).success).toBe(false)
    expect(esquemaDatosPersona.safeParse({ ...base, telefono: '+54 351 555-1234' }).success).toBe(true)
    expect(esquemaDatosPersona.safeParse({ ...base, telefono: 'llamame' }).success).toBe(false)
    expect(esquemaDatosPersona.safeParse({ ...base, nombre: 'x'.repeat(61) }).success).toBe(false)
  })

  it('con plantilla, la fecha de inicio es obligatoria', () => {
    const alta = { ...base, profeId: '', plantillaId: 'pl1', fechaInicio: '' }
    expect(esquemaAltaAlumno.safeParse(alta).success).toBe(false)
    expect(esquemaAltaAlumno.safeParse({ ...alta, fechaInicio: '2027-01-04' }).success).toBe(true)
    expect(esquemaAltaAlumno.safeParse({ ...alta, plantillaId: '' }).success).toBe(true)
  })

  it('el cuerpo solo manda el profe si es admin y la fecha si hay plantilla', () => {
    const datos = { ...base, telefono: ' ', profeId: 'p9', plantillaId: '', fechaInicio: '2027-01-04' }
    expect(cuerpoAltaAlumno(datos, false)).toEqual({ ...base, telefono: null, profeId: null, plantillaId: null, fechaInicio: null })
    expect(cuerpoAltaAlumno({ ...datos, plantillaId: 'pl1' }, true)).toMatchObject({ profeId: 'p9', plantillaId: 'pl1', fechaInicio: '2027-01-04' })
  })
})

describe('alta de alumno', () => {
  const plantillas = ok({ items: [{ id: 'pl1', nombre: 'Inicial bajo impacto', objetivo: 'bajarDePeso', nivel: 'principiante', semanas: 8 }], total: 1, pagina: 1, tamanio: 100 })

  it('crea el alumno y muestra la contraseña temporal una vez', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) => {
      if (String(url).startsWith('/bff/api/plantillas')) return plantillas
      return ok({ usuario: alumno({ id: 'nuevo' }), passwordTemporal: 'Ab3dEf7hJk9m', plan: null }, 201)
    })
    renderConTema(<FormAlumno />, { sesion: sesionDe(['profe']) })
    expect(screen.queryByLabelText(/Profe a cargo/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Fecha de inicio')).toHaveValue(proximoLunes())
    await usuario.type(screen.getByLabelText(/^Nombre/), 'Martina')
    await usuario.type(screen.getByLabelText(/^Apellido/), 'Gómez')
    await usuario.type(screen.getByLabelText(/^Email/), 'martina@formio.test')
    await usuario.click(screen.getByRole('button', { name: 'Crear alumno' }))

    const dialogo = await screen.findByRole('dialog', { name: 'Alumno creado' })
    expect(within(dialogo).getByLabelText('Contraseña temporal')).toHaveTextContent('Ab3dEf7hJk9m')
    const [, init] = fetchFalso.mock.calls.find(([u]) => String(u) === '/bff/api/usuarios/alumnos')!
    expect(JSON.parse(String(init?.body))).toEqual({
      nombre: 'Martina',
      apellido: 'Gómez',
      email: 'martina@formio.test',
      telefono: null,
      profeId: null,
      plantillaId: null,
      fechaInicio: null,
    })
    await usuario.click(within(dialogo).getByRole('button', { name: 'Listo, ya lo guardé' }))
    expect(router.push).toHaveBeenCalledWith('/alumnos/nuevo')
  })

  it('muestra en el campo el error de la API (email repetido)', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) =>
      String(url).startsWith('/bff/api/plantillas') ? plantillas : falla(400, 'VALIDACION', 'Datos inválidos', [{ campo: 'Email', mensaje: 'Ya hay un usuario con ese email.' }]),
    )
    renderConTema(<FormAlumno />)
    await usuario.type(screen.getByLabelText(/^Nombre/), 'Martina')
    await usuario.type(screen.getByLabelText(/^Apellido/), 'Gómez')
    await usuario.type(screen.getByLabelText(/^Email/), 'martina@formio.test')
    await usuario.click(screen.getByRole('button', { name: 'Crear alumno' }))
    expect(await screen.findByText('Ya hay un usuario con ese email.')).toBeInTheDocument()
  })

  it('el admin tiene que elegir el profe', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) =>
      String(url).startsWith('/bff/api/plantillas') ? plantillas : ok({ items: [alumno({ id: 'p1', nombre: 'Lucía', apellido: 'Pérez', roles: ['profe'] })], total: 1, pagina: 1, tamanio: 100 }),
    )
    renderConTema(<FormAlumno />, { sesion: sesionDe(['admin']) })
    await usuario.type(screen.getByLabelText(/^Nombre/), 'Martina')
    await usuario.type(screen.getByLabelText(/^Apellido/), 'Gómez')
    await usuario.type(screen.getByLabelText(/^Email/), 'martina@formio.test')
    await usuario.click(screen.getByRole('button', { name: 'Crear alumno' }))
    expect(await screen.findByText('Elegí el profe a cargo.')).toBeInTheDocument()
    await waitFor(() => expect(fetchFalso.mock.calls.some(([u]) => String(u) === '/bff/api/usuarios/alumnos')).toBe(false))
  })
})
