import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EditorPlantilla, cuerpoPlantilla, validarDatosPlantilla } from '@/components/plantillas/EditorPlantilla'
import { ListaPlantillas, puedeEliminar } from '@/components/plantillas/ListaPlantillas'
import { aApi, campoApi, desdeApi, ops, siguienteLetra, validarArbol, type SemanaEditor } from '@/lib/arbol'
import type { Plantilla, SemanaArbol } from '@/lib/tipos'
import { falla, ok, renderConTema, sesionDe } from './utils/render'
import { router } from './setup'

const fetchFalso = vi.fn<typeof fetch>()

const ej = (id: string, nombre: string, extra: Partial<SemanaArbol['rutinas'][number]['ejercicios'][number]> = {}) => ({
  id: `re-${id}`,
  ejercicioId: id,
  nombre,
  grupoMuscular: 'Pecho',
  miniatura: null,
  imagenes: [],
  series: 3,
  repsMin: 10,
  repsMax: 12,
  duracionMin: null,
  duracionSeg: null,
  descansoSeg: 90,
  indicacion: null,
  ...extra,
})

const arbolApi = (): SemanaArbol[] => [
  {
    numero: 1,
    rutinas: [
      { id: 'r-a', letra: 'A', nombre: 'Tren superior', diaSugerido: 'lunes', ejercicios: [ej('e1', 'Press de pecho'), ej('e2', 'Jalón al pecho')] },
      { id: 'r-b', letra: 'B', nombre: 'Tren inferior', diaSugerido: null, ejercicios: [ej('e3', 'Prensa'), ej('e4', 'Plancha', { repsMin: null, repsMax: null, duracionSeg: 30 })] },
    ],
  },
  { numero: 2, rutinas: [{ id: 'r-c', letra: 'A', nombre: 'Full body', diaSugerido: null, ejercicios: [ej('e5', 'Caminata', { series: 1, repsMin: null, repsMax: null, duracionMin: 20 })] }] },
]

const plantilla = (extra: Partial<Plantilla> = {}): Plantilla => ({
  id: 'pl1',
  nombre: 'Inicial bajo impacto',
  descripcion: 'Para arrancar',
  objetivo: 'bajarDePeso',
  nivel: 'principiante',
  global: false,
  propietario: { id: 'u1', nombre: 'Lucía', apellido: 'Pérez' },
  editable: true,
  asignacionesActivas: 0,
  fechaModificacion: '2026-12-29T10:00:00',
  semanas: arbolApi(),
  ...extra,
})

beforeEach(() => {
  fetchFalso.mockReset()
  router.push.mockReset()
  router.replace.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

describe('operaciones del árbol', () => {
  const base = () => desdeApi(arbolApi())

  it('agrega una semana al final con una rutina A vacía', () => {
    const s = ops.agregarSemana(base())
    expect(s).toHaveLength(3)
    expect(s[2].rutinas.map((r) => [r.letra, r.nombre, r.ejercicios.length])).toEqual([['A', 'Rutina A', 0]])
  })

  it('duplica una semana al final o a continuación, sin ids', () => {
    const alFinal = ops.duplicarSemana(base(), 0)
    expect(alFinal).toHaveLength(3)
    expect(alFinal[2].rutinas.map((r) => r.nombre)).toEqual(['Tren superior', 'Tren inferior'])
    expect(alFinal[2].rutinas.every((r) => r.id === null && r.ejercicios.every((e) => e.id === null))).toBe(true)
    expect(alFinal[2].clave).not.toBe(alFinal[0].clave)
    const aContinuacion = ops.duplicarSemana(base(), 0, 0)
    expect(aContinuacion.map((s) => s.rutinas[0].nombre)).toEqual(['Tren superior', 'Tren superior', 'Full body'])
  })

  it('mueve y elimina semanas', () => {
    const movida = ops.moverSemana(base(), 1, 0)
    expect(movida.map((s) => s.rutinas[0].nombre)).toEqual(['Full body', 'Tren superior'])
    expect(ops.eliminarSemana(base(), 0).map((s) => s.rutinas[0].nombre)).toEqual(['Full body'])
  })

  it('duplica una rutina a continuación con la siguiente letra libre', () => {
    const s = ops.duplicarRutina(base(), 0, 0)
    expect(s[0].rutinas.map((r) => r.letra)).toEqual(['A', 'C', 'B'])
    expect(s[0].rutinas[1].id).toBeNull()
    expect(s[0].rutinas[1].ejercicios.map((e) => e.nombre)).toEqual(['Press de pecho', 'Jalón al pecho'])
    expect(siguienteLetra(Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)))).toBe('AA')
  })

  it('reordena rutinas y ejercicios', () => {
    expect(ops.moverRutina(base(), 0, 1, 0)[0].rutinas.map((r) => r.letra)).toEqual(['B', 'A'])
    expect(ops.moverEjercicio(base(), 0, 0, 0, 1)[0].rutinas[0].ejercicios.map((e) => e.nombre)).toEqual(['Jalón al pecho', 'Press de pecho'])
  })

  it('agrega ejercicios con 3 series de 10–12 y 90 s, y duplica un ejercicio', () => {
    const s = ops.agregarEjercicios(base(), 1, 0, [{ id: 'e9', nombre: 'Remo', grupoMuscular: 'Espalda', miniatura: null, imagenes: [] }])
    const nuevo = s[1].rutinas[0].ejercicios[1]
    expect([nuevo.nombre, nuevo.series, nuevo.repsMin, nuevo.repsMax, nuevo.descansoSeg, nuevo.id]).toEqual(['Remo', 3, 10, 12, 90, null])
    const dup = ops.duplicarEjercicio(base(), 0, 0, 0)[0].rutinas[0].ejercicios
    expect(dup.map((e) => e.nombre)).toEqual(['Press de pecho', 'Press de pecho', 'Jalón al pecho'])
    expect(dup[1].id).toBeNull()
  })

  it('cambia entre reps, segundos y minutos', () => {
    const seg = ops.cambiarTipo(base(), 0, 0, 0, 'seg')[0].rutinas[0].ejercicios[0]
    expect([seg.repsMin, seg.repsMax, seg.duracionSeg]).toEqual([null, null, 30])
    const min = ops.cambiarTipo(base(), 0, 0, 0, 'min')[0].rutinas[0].ejercicios[0]
    expect([min.duracionMin, min.series]).toEqual([20, 1])
  })

  it('el cuerpo para la API conserva ids, orden y prescripciones', () => {
    const cuerpo = aApi(base())
    expect(cuerpo[0].rutinas[0]).toEqual({
      id: 'r-a',
      letra: 'A',
      nombre: 'Tren superior',
      diaSugerido: 'lunes',
      ejercicios: [
        { id: 're-e1', ejercicioId: 'e1', series: 3, repsMin: 10, repsMax: 12, duracionMin: null, duracionSeg: null, descansoSeg: 90, indicacion: null },
        { id: 're-e2', ejercicioId: 'e2', series: 3, repsMin: 10, repsMax: 12, duracionMin: null, duracionSeg: null, descansoSeg: 90, indicacion: null },
      ],
    })
    expect(cuerpo[0].rutinas[1].ejercicios[1]).toMatchObject({ repsMin: null, duracionSeg: 30 })
  })
})

describe('validaciones del árbol (iguales a la API)', () => {
  const con = (cambio: (s: SemanaEditor[]) => SemanaEditor[]) => validarArbol(cambio(desdeApi(arbolApi())))

  it('un árbol correcto no tiene errores', () => {
    expect(validarArbol(desdeApi(arbolApi()))).toEqual({})
  })

  it('pide al menos 1 semana con 1 rutina con 1 ejercicio', () => {
    expect(validarArbol([])).toEqual({ semanas: 'Agregá al menos una semana.' })
    expect(con((s) => ops.agregarSemana(s))['semanas[2].rutinas[0].ejercicios']).toBe('La rutina necesita al menos un ejercicio.')
    expect(con((s) => ops.eliminarRutina(ops.eliminarRutina(s, 0, 0), 0, 0))['semanas[0].rutinas']).toBe('La semana 1 necesita al menos una rutina.')
  })

  it('series 1–10, reps 1–100 y mín ≤ máx, descanso 0–600', () => {
    const errores = con((s) => {
      let x = ops.actualizarEjercicio(s, 0, 0, 0, { series: 11 })
      x = ops.actualizarEjercicio(x, 0, 0, 1, { repsMin: 12, repsMax: 8 })
      x = ops.actualizarEjercicio(x, 0, 1, 0, { descansoSeg: 601, repsMax: 101 })
      return x
    })
    expect(errores['semanas[0].rutinas[0].ejercicios[0].series']).toBe('Las series van de 1 a 10.')
    expect(errores['semanas[0].rutinas[0].ejercicios[1].repsMax']).toBe('Las reps máximas no pueden ser menos que las mínimas.')
    expect(errores['semanas[0].rutinas[1].ejercicios[0].descansoSeg']).toBe('El descanso va de 0 a 600 segundos.')
    expect(errores['semanas[0].rutinas[1].ejercicios[0].repsMax']).toBe('Las reps van de 1 a 100.')
    expect(con((s) => ops.actualizarEjercicio(s, 0, 0, 0, { series: 0 }))['semanas[0].rutinas[0].ejercicios[0].series']).toBeDefined()
    expect(con((s) => ops.actualizarEjercicio(s, 0, 0, 0, { descansoSeg: 0 }))).toEqual({})
  })

  it('letras únicas por semana y nombre obligatorio', () => {
    const errores = con((s) => ops.actualizarRutina(ops.actualizarRutina(s, 0, 1, { letra: 'a' }), 0, 0, { nombre: '  ' }))
    expect(errores['semanas[0].rutinas[1].letra']).toBe('La letra A ya está en la semana 1.')
    expect(errores['semanas[0].rutinas[0].nombre']).toBeDefined()
  })

  it('los datos de la plantilla y los campos de la API', () => {
    expect(validarDatosPlantilla({ nombre: 'P', descripcion: '', objetivo: 'general', nivel: 'principiante', global: false }).nombre).toBeDefined()
    expect(campoApi('Semanas[0].Rutinas[1].Ejercicios[2].Series')).toBe('semanas[0].rutinas[1].ejercicios[2].series')
    expect(cuerpoPlantilla({ nombre: ' X1 ', descripcion: '', objetivo: 'fuerza', nivel: 'avanzado', global: true }, [], false)).toMatchObject({ nombre: 'X1', descripcion: null, global: null })
  })
})

describe('editor de plantillas', () => {
  const api = (respuestaPut?: (cuerpo: unknown) => Response) =>
    fetchFalso.mockImplementation(async (url, init) => {
      const u = String(url)
      if (u === '/bff/api/plantillas/pl1' && init?.method === 'PUT') return respuestaPut ? respuestaPut(JSON.parse(String(init.body))) : ok(plantilla())
      if (u === '/bff/api/plantillas/pl1') return ok(plantilla())
      if (u.startsWith('/bff/api/ejercicios/filtros')) return ok({ gruposMusculares: [], equipamientos: [] })
      if (u.startsWith('/bff/api/ejercicios')) {
        return ok({
          items: [{ id: 'e9', nombre: 'Remo con barra', nombreOriginal: 'Barbell Row', grupoMuscular: 'Espalda', equipamiento: 'Barra', origen: 'catalogo', miniatura: null, imagenes: [], creadoPor: null }],
          total: 1,
          pagina: 1,
          tamanio: 30,
        })
      }
      return ok(null)
    })

  it('muestra semanas como pestañas y las rutinas con su letra', async () => {
    api()
    renderConTema(<EditorPlantilla id="pl1" />)
    expect(await screen.findByRole('tab', { name: 'Semana 1' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Semana 2' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre de la rutina A')).toHaveValue('Tren superior')
    expect(screen.getByTestId('fila-Press de pecho')).toBeInTheDocument()
    expect(screen.getByText('Todo guardado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
  })

  it('editar marca cambios sin guardar y guarda el árbol completo con PUT', async () => {
    const usuario = userEvent.setup()
    let enviado: { nombre: string; semanas: ReturnType<typeof aApi> } | null = null
    api((cuerpo) => {
      enviado = cuerpo as typeof enviado
      return ok(plantilla())
    })
    renderConTema(<EditorPlantilla id="pl1" />)
    const fila = await screen.findByTestId('fila-Press de pecho')
    const series = within(fila).getByLabelText('Series')
    await usuario.clear(series)
    await usuario.type(series, '4')
    expect(screen.getByText('Cambios sin guardar')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Acciones de la rutina B' }))
    await usuario.click(screen.getByRole('menuitem', { name: 'Duplicar rutina' }))
    expect(screen.getByLabelText('Nombre de la rutina C')).toHaveValue('Tren inferior')

    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(enviado).not.toBeNull())
    const cuerpo = enviado as unknown as { nombre: string; objetivo: string; semanas: ReturnType<typeof aApi> }
    expect(cuerpo.nombre).toBe('Inicial bajo impacto')
    expect(cuerpo.objetivo).toBe('bajarDePeso')
    expect(cuerpo.semanas).toHaveLength(2)
    expect(cuerpo.semanas[0].rutinas.map((r) => r.letra)).toEqual(['A', 'B', 'C'])
    expect(cuerpo.semanas[0].rutinas[0].ejercicios[0]).toMatchObject({ id: 're-e1', series: 4 })
    expect(cuerpo.semanas[0].rutinas[2].id).toBeNull()
  })

  it('agrega una semana, la duplica y agrega ejercicios desde el selector', async () => {
    const usuario = userEvent.setup()
    api()
    renderConTema(<EditorPlantilla id="pl1" />)
    await usuario.click(await screen.findByRole('button', { name: 'Agregar semana' }))
    expect(screen.getByRole('tab', { name: 'Semana 3' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Todavía no tiene ejercicios.')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Agregar ejercicio' }))
    const dialogo = await screen.findByRole('dialog', { name: 'Agregar ejercicios' })
    await usuario.click(await within(dialogo).findByRole('button', { name: 'Elegir Remo con barra' }))
    expect(within(dialogo).getByText(/1 elegido/)).toBeInTheDocument()
    await usuario.click(within(dialogo).getByRole('button', { name: 'Agregar ejercicio' }))
    const fila = await screen.findByTestId('fila-Remo con barra')
    expect(within(fila).getByLabelText('Series')).toHaveValue(3)
    expect(within(fila).getByLabelText('Reps mín')).toHaveValue(10)
    expect(within(fila).getByLabelText('Reps máx')).toHaveValue(12)
    expect(within(fila).getByLabelText('Descanso s')).toHaveValue(90)

    await usuario.click(await screen.findByRole('button', { name: 'Acciones de la semana 3' }))
    await usuario.click(screen.getByRole('menuitem', { name: 'Duplicar al final' }))
    expect(screen.getByRole('tab', { name: 'Semana 4' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByTestId('fila-Remo con barra')).toBeInTheDocument()
  })

  it('no guarda con errores y los muestra inline', async () => {
    const usuario = userEvent.setup()
    api()
    renderConTema(<EditorPlantilla id="pl1" />)
    const fila = await screen.findByTestId('fila-Press de pecho')
    await usuario.clear(within(fila).getByLabelText('Series'))
    await usuario.type(within(fila).getByLabelText('Series'), '12')
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await within(fila).findByText('Las series van de 1 a 10.')).toBeInTheDocument()
    expect(screen.getByText('1 campo para revisar')).toBeInTheDocument()
    expect(fetchFalso.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false)
  })

  it('muestra en su lugar los errores que devuelve la API', async () => {
    const usuario = userEvent.setup()
    api(() => falla(400, 'VALIDACION', 'Datos inválidos', [{ campo: 'semanas[1].rutinas[0].nombre', mensaje: 'Nombre repetido en el servidor.' }]))
    renderConTema(<EditorPlantilla id="pl1" />)
    await usuario.type(await screen.findByLabelText('Nombre de la rutina A'), ' 1')
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Nombre repetido en el servidor.')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Semana 2 (con errores)' })).toHaveAttribute('aria-selected', 'true')
  })

  it('descartar vuelve a lo guardado', async () => {
    const usuario = userEvent.setup()
    api()
    renderConTema(<EditorPlantilla id="pl1" />)
    const nombre = await screen.findByLabelText('Nombre de la rutina A')
    await usuario.type(nombre, ' x')
    await usuario.click(screen.getByRole('button', { name: 'Descartar' }))
    await usuario.click(within(screen.getByRole('dialog', { name: 'Descartar cambios' })).getByRole('button', { name: 'Descartar' }))
    expect(screen.getByLabelText('Nombre de la rutina A')).toHaveValue('Tren superior')
    expect(screen.getByText('Todo guardado')).toBeInTheDocument()
  })

  it('la vista previa muestra la semana como en la app', async () => {
    const usuario = userEvent.setup()
    api()
    renderConTema(<EditorPlantilla id="pl1" />)
    await usuario.click(await screen.findByRole('button', { name: 'Vista previa' }))
    const dialogo = screen.getByRole('dialog', { name: 'Vista previa' })
    expect(within(dialogo).getByText('Semana 1 de 2')).toBeInTheDocument()
    expect(within(dialogo).getAllByText('3 × 10–12 · 90 s descanso')).toHaveLength(3)
    expect(within(dialogo).getByText('3 × 30 s · 90 s descanso')).toBeInTheDocument()
  })

  it('una plantilla global es de solo lectura para un profe', async () => {
    fetchFalso.mockImplementation(async () => ok(plantilla({ global: true, editable: false, propietario: null })))
    renderConTema(<EditorPlantilla id="pl1" />, { sesion: sesionDe(['profe']) })
    expect(await screen.findByRole('button', { name: 'Duplicar para editar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Guardar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Agregar semana' })).not.toBeInTheDocument()
  })

  it('una plantilla nueva se crea con POST y abre su página', async () => {
    const usuario = userEvent.setup()
    fetchFalso.mockImplementation(async (url, init) => {
      const u = String(url)
      if (u === '/bff/api/plantillas' && init?.method === 'POST') return ok(plantilla({ id: 'nueva' }), 201)
      if (u.startsWith('/bff/api/ejercicios/filtros')) return ok({ gruposMusculares: [], equipamientos: [] })
      return ok({ items: [{ id: 'e9', nombre: 'Remo con barra', nombreOriginal: 'x', grupoMuscular: null, equipamiento: null, origen: 'catalogo', miniatura: null, imagenes: [], creadoPor: null }], total: 1, pagina: 1, tamanio: 30 })
    })
    renderConTema(<EditorPlantilla />, { sesion: sesionDe(['admin']) })
    expect(screen.getByRole('checkbox', { name: /Global/ })).toBeChecked()
    await usuario.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Fuerza 4 semanas')
    await usuario.click(screen.getByRole('button', { name: 'Agregar ejercicio' }))
    await usuario.click(await screen.findByRole('button', { name: 'Elegir Remo con barra' }))
    await usuario.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Agregar ejercicio' }))
    await usuario.click(await screen.findByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/plantillas/nueva'))
    const [, init] = fetchFalso.mock.calls.find(([u, i]) => String(u) === '/bff/api/plantillas' && i?.method === 'POST')!
    expect(JSON.parse(String(init?.body))).toMatchObject({ nombre: 'Fuerza 4 semanas', global: true, semanas: [{ rutinas: [{ letra: 'A', ejercicios: [{ ejercicioId: 'e9', series: 3 }] }] }] })
  })
})

describe('lista de plantillas', () => {
  it('muestra las cards y solo permite eliminar las propias sin asignaciones', async () => {
    const usuario = userEvent.setup()
    const resumen = (id: string, extra: object) => ({
      id,
      nombre: `Plantilla ${id}`,
      descripcion: null,
      objetivo: 'general',
      nivel: 'intermedio',
      global: false,
      propietario: null,
      semanas: 4,
      diasPorSemana: 3,
      asignacionesActivas: 0,
      editable: true,
      fechaModificacion: '2026-12-01T00:00:00',
      ...extra,
    })
    fetchFalso.mockImplementation(async () => ok({ items: [resumen('1', {}), resumen('2', { asignacionesActivas: 2 }), resumen('3', { global: true, editable: false })], total: 3, pagina: 1, tamanio: 100 }))
    renderConTema(<ListaPlantillas />)
    expect(await screen.findByText('Plantilla 1')).toBeInTheDocument()
    expect(screen.getByText('Global')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Acciones de Plantilla 2' }))
    expect(screen.getByRole('menuitem', { name: /Eliminar/ })).toHaveAttribute('aria-disabled', 'true')
    expect(puedeEliminar({ editable: true, asignacionesActivas: 0 })).toBe(true)
    expect(puedeEliminar({ editable: false, asignacionesActivas: 0 })).toBe(false)
  })
})
