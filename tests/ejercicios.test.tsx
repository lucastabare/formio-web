import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ListaEjercicios } from '@/components/ejercicios/ListaEjercicios'
import { FormEjercicio, cuerpoEjercicio, esquemaEjercicio } from '@/components/ejercicios/FormEjercicio'
import { ImagenEjercicio, INTERVALO_ANIMACION_MS } from '@/components/ejercicios/ImagenEjercicio'
import { cambiosImagenes, validarImagen } from '@/components/ejercicios/imagenes'
import { parametrosEjercicios, FILTRO_VACIO } from '@/components/ejercicios/useEjercicios'
import type { Ejercicio, EjercicioResumen } from '@/lib/tipos'
import { ok, renderConTema, sesionDe } from './utils/render'
import { router } from './setup'

const fetchFalso = vi.fn<typeof fetch>()

const resumen = (i: number, extra: Partial<EjercicioResumen> = {}): EjercicioResumen => ({
  id: `e${i}`,
  nombre: `Ejercicio ${i}`,
  nombreOriginal: `Exercise ${i}`,
  grupoMuscular: 'Pecho',
  equipamiento: 'Máquina',
  origen: 'catalogo',
  miniatura: `/media/ej/${i}-0.jpg`,
  imagenes: [`/media/ej/${i}-0.jpg`, `/media/ej/${i}-1.jpg`],
  creadoPor: null,
  ...extra,
})

const detalle = (extra: Partial<Ejercicio> = {}): Ejercicio => ({
  ...resumen(1),
  idExterno: 'Leverage_Chest_Press',
  musculosSecundarios: ['Tríceps', 'Hombros'],
  nivel: 'principiante',
  categoria: 'fuerza',
  mecanica: 'compuesto',
  instrucciones: ['Sentate con la espalda apoyada.', 'Empujá hasta estirar los brazos.'],
  instruccionesTraducidas: true,
  editable: false,
  ...extra,
})

const filtros = { gruposMusculares: [{ valor: 'chest', etiqueta: 'Pecho' }], equipamientos: [{ valor: 'machine', etiqueta: 'Máquina' }] }

beforeEach(() => {
  fetchFalso.mockReset()
  router.push.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

describe('imágenes', () => {
  it('valida tipo y peso como la API', () => {
    expect(validarImagen(new File(['x'], 'a.jpg', { type: 'image/jpeg' }))).toBeNull()
    expect(validarImagen(new File(['x'], 'a.gif', { type: 'image/gif' }))).toMatch(/JPG, PNG o WEBP/)
    const grande = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' })
    expect(validarImagen(grande)).toMatch(/2 MB/)
  })

  it('arma las subidas y los borrados', () => {
    const archivo = new File(['x'], 'a.jpg', { type: 'image/jpeg' })
    expect(cambiosImagenes([{ tipo: 'quitada', url: '/m/1' }, { tipo: 'nueva', archivo, vista: 'blob:1' }])).toEqual({ subir: [{ numero: 2, archivo }], quitar: [1] })
    expect(cambiosImagenes([{ tipo: 'actual', url: '/m/1' }, { tipo: 'vacia' }])).toEqual({ subir: [], quitar: [] })
  })

  it('alterna las 2 imágenes cada 600 ms al pasar el mouse', () => {
    vi.useFakeTimers()
    const { container } = renderConTema(<ImagenEjercicio imagenes={['/a.jpg', '/b.jpg']} nombre="Press" animar="hover" tamano={48} />)
    const caja = container.querySelector('[data-indice]') as HTMLElement
    expect(caja.dataset.indice).toBe('0')
    fireEvent.mouseEnter(caja)
    act(() => vi.advanceTimersByTime(INTERVALO_ANIMACION_MS))
    expect(caja.dataset.indice).toBe('1')
    act(() => vi.advanceTimersByTime(INTERVALO_ANIMACION_MS))
    expect(caja.dataset.indice).toBe('0')
    fireEvent.mouseLeave(caja)
    act(() => vi.advanceTimersByTime(INTERVALO_ANIMACION_MS * 3))
    expect(caja.dataset.indice).toBe('0')
    vi.useRealTimers()
  })

  it('sin imagen muestra el placeholder', () => {
    renderConTema(<ImagenEjercicio imagenes={[]} nombre="Plancha" tamano={48} />)
    expect(screen.getByRole('img', { name: 'Plancha: sin imagen' })).toBeInTheDocument()
  })
})

describe('formulario de ejercicio', () => {
  it('valida como la API', () => {
    const base = { nombre: 'Press', grupoMuscular: '', equipamiento: '', musculosSecundarios: [], instrucciones: '' }
    expect(esquemaEjercicio.safeParse(base).success).toBe(true)
    expect(esquemaEjercicio.safeParse({ ...base, nombre: 'P' }).success).toBe(false)
    expect(esquemaEjercicio.safeParse({ ...base, musculosSecundarios: Array.from({ length: 11 }, (_, i) => `m${i}`) }).success).toBe(false)
    expect(esquemaEjercicio.safeParse({ ...base, instrucciones: 'x'.repeat(5001) }).success).toBe(false)
  })

  it('manda las instrucciones de a una por línea y los vacíos como null', () => {
    expect(cuerpoEjercicio({ nombre: ' Press ', grupoMuscular: ' ', equipamiento: 'Máquina', musculosSecundarios: ['Tríceps', ' '], instrucciones: 'Uno\n\n  Dos  \n' })).toEqual({
      nombre: 'Press',
      grupoMuscular: null,
      equipamiento: 'Máquina',
      musculosSecundarios: ['Tríceps'],
      instrucciones: 'Uno\nDos',
    })
  })

  it('crea el ejercicio y después sube la imagen elegida', async () => {
    const usuario = userEvent.setup()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:vista' }))
    fetchFalso.mockImplementation(async (url, init) => {
      const u = String(url)
      if (u.startsWith('/bff/api/ejercicios/filtros')) return ok(filtros)
      if (u === '/bff/api/ejercicios' && init?.method === 'POST') return ok(detalle({ id: 'nuevo', origen: 'propio', imagenes: [] }), 201)
      return ok(detalle({ id: 'nuevo' }))
    })
    renderConTema(<FormEjercicio />, { sesion: sesionDe(['profe']) })
    expect(screen.getByText(/Va a ser propio/)).toBeInTheDocument()
    await usuario.type(screen.getByLabelText(/^Nombre/), 'Sentadilla búlgara')
    const archivo = new File(['img'], 'foto.png', { type: 'image/png' })
    fireEvent.drop(screen.getByTestId('carga-Imagen 1'), { dataTransfer: { files: [archivo] } })
    expect(await screen.findByAltText('Vista previa de Imagen 1')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Crear ejercicio' }))

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/ejercicios'))
    const subida = fetchFalso.mock.calls.find(([u]) => String(u) === '/bff/api/ejercicios/nuevo/imagenes/1')
    expect(subida?.[1]?.method).toBe('POST')
    expect((subida?.[1]?.body as FormData).get('archivo')).toBe(archivo)
  })

  it('rechaza un archivo que no es imagen sin mandarlo', async () => {
    fetchFalso.mockImplementation(async () => ok(filtros))
    renderConTema(<FormEjercicio />)
    fireEvent.drop(screen.getByTestId('carga-Imagen 2'), { dataTransfer: { files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] } })
    expect(await screen.findByText('Tiene que ser una imagen JPG, PNG o WEBP.')).toHaveAttribute('role', 'alert')
    expect(screen.queryByAltText('Vista previa de Imagen 2')).not.toBeInTheDocument()
  })
})

describe('listado de ejercicios', () => {
  it('traduce los filtros a la API', () => {
    expect(parametrosEjercicios({ ...FILTRO_VACIO, buscar: ' press ', origen: 'propio' }, 2)).toEqual({
      buscar: 'press',
      grupoMuscular: undefined,
      equipamiento: undefined,
      origen: 'propio',
      pagina: 2,
      tamanio: 30,
    })
  })

  it('pagina en forma infinita y abre el detalle con las imágenes animadas', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) => {
      const u = String(url)
      if (u.startsWith('/bff/api/ejercicios/filtros')) return ok(filtros)
      if (u.startsWith('/bff/api/ejercicios/e1')) return ok(detalle())
      const pagina = new URL(u, 'http://x').searchParams.get('pagina')
      return ok({ items: pagina === '2' ? [resumen(31)] : Array.from({ length: 30 }, (_, i) => resumen(i + 1)), total: 31, pagina: Number(pagina), tamanio: 30 })
    })
    renderConTema(<ListaEjercicios />)
    expect(await screen.findByText('31 ejercicios')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Ver Ejercicio/ })).toHaveLength(30)
    await usuario.click(screen.getByRole('button', { name: 'Cargar más' }))
    expect(await screen.findByRole('button', { name: 'Ver Ejercicio 31' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cargar más' })).not.toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Ver Ejercicio 1' }))
    expect(await screen.findByText('Sentate con la espalda apoyada.')).toBeInTheDocument()
    expect(screen.getByText('Tríceps')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Editar/ })).not.toBeInTheDocument()
  })

  it('el admin puede editar la traducción de uno del catálogo', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url) => {
      const u = String(url)
      if (u.startsWith('/bff/api/ejercicios/filtros')) return ok(filtros)
      if (u.startsWith('/bff/api/ejercicios/e1')) return ok(detalle({ editable: true }))
      return ok({ items: [resumen(1)], total: 1, pagina: 1, tamanio: 30 })
    })
    renderConTema(<ListaEjercicios />, { sesion: sesionDe(['admin']) })
    await usuario.click(await screen.findByRole('button', { name: 'Ver Ejercicio 1' }))
    expect(await screen.findByRole('link', { name: 'Editar traducción' })).toHaveAttribute('href', '/ejercicios/e1/editar')
  })
})
