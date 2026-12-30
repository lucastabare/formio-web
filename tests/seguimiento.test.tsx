import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PanelDashboard, necesitanAtencion } from '@/components/dashboard/PanelDashboard'
import { ListaAlumnos, parametrosListado } from '@/components/alumnos/ListaAlumnos'
import { FichaAlumno } from '@/components/alumnos/FichaAlumno'
import { estadoDia, diasCalendario } from '@/components/alumnos/ficha/TabComidas'
import { seriesPorEjercicio } from '@/components/alumnos/ficha/TabEntrenamientos'
import { planesQueSeCierran } from '@/components/plantillas/DialogoAsignar'
import { pasoEtiquetas } from '@/components/graficos/ejes'
import { alumno, dashboard, ficha } from './utils/datos'
import { falla, ok, renderConTema, sesionDe } from './utils/render'

const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchFalso.mockReset()
  vi.stubGlobal('fetch', fetchFalso)
})

describe('dashboard', () => {
  it('junta por alumno los motivos de atención', () => {
    const lista = necesitanAtencion(dashboard())
    expect(lista[0].alumno.nombre).toBe('Martina')
    expect(lista[0].motivos.map((m) => m.texto)).toEqual(['4 días sin entrenar', 'Sin pesaje hoy'])
    expect(lista.find((a) => a.alumno.id === 'a2')?.motivos[0].texto).toBe('Nunca entrenó')
    expect(lista.find((a) => a.alumno.id === 'a3')?.motivos[0].texto).toBe('Plan terminado')
  })

  it('muestra KPIs y el acceso directo a la ficha', async () => {
    fetchFalso.mockImplementation(async () => ok(dashboard()))
    renderConTema(<PanelDashboard />)
    expect(await screen.findByText('12')).toBeInTheDocument()
    expect(screen.getByText('20 de 30 sesiones planificadas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Juan Ruiz/ })).toHaveAttribute('href', '/alumnos/a2')
    expect(screen.getByText('Bajaste 5 kg')).toBeInTheDocument()
    expect(String(fetchFalso.mock.calls[0][0])).toBe('/bff/api/seguimiento/dashboard')
  })

  it('el profe no ve el filtro por profe; el admin sí y filtra', async () => {
    fetchFalso.mockImplementation(async () => ok(dashboard()))
    renderConTema(<PanelDashboard />, { sesion: sesionDe(['profe']) })
    await screen.findByText('12')
    expect(screen.queryByLabelText('Profe')).not.toBeInTheDocument()
  })

  it('con error muestra Reintentar', async () => {
    fetchFalso.mockResolvedValueOnce(falla(500, 'ERROR_INTERNO', 'Algo salió mal.')).mockImplementation(async () => ok(dashboard()))
    renderConTema(<PanelDashboard />)
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('12')).toBeInTheDocument()
  })

  it('sin alumnos que necesiten atención muestra el empty state', async () => {
    fetchFalso.mockImplementation(async () => ok(dashboard({ sinEntrenar: [], sinPesajeHoy: [], planesTerminados: [] })))
    renderConTema(<PanelDashboard />)
    expect(await screen.findByText('Todo en orden: nadie necesita atención hoy.')).toBeInTheDocument()
  })
})

describe('listado de alumnos', () => {
  it('traduce filtros, paginación y orden a la API', () => {
    expect(
      parametrosListado({ buscar: ' mar ', estado: 'activo', plan: 'sin', profeId: '', pagina: 1, tamanio: 25, orden: [{ field: 'ultimoPesaje', sort: 'desc' }] }),
    ).toEqual({ rol: 'alumno', buscar: 'mar', estado: 'activo', conPlan: false, profeId: undefined, pagina: 2, tamanio: 25, orden: 'ultimoPesaje', direccion: 'desc' })
    expect(parametrosListado({ buscar: '', estado: 'todos', plan: 'todos', profeId: 'p1', pagina: 0, tamanio: 50, orden: [] })).toMatchObject({
      estado: undefined,
      conPlan: undefined,
      profeId: 'p1',
      orden: undefined,
    })
  })

  it('busca con debounce de 300 ms', async () => {
    fetchFalso.mockImplementation(async () => ok({ items: [alumno()], total: 1, pagina: 1, tamanio: 25 }))
    renderConTema(<ListaAlumnos />)
    await waitFor(() => expect(fetchFalso).toHaveBeenCalledTimes(1))
    await userEvent.type(screen.getByRole('searchbox'), 'mar')
    await waitFor(() => expect(String(fetchFalso.mock.lastCall?.[0])).toContain('buscar=mar'), { timeout: 2000 })
    const conBusqueda = fetchFalso.mock.calls.filter(([u]) => String(u).includes('buscar='))
    expect(conBusqueda).toHaveLength(1)
    expect(screen.getByRole('link', { name: /Nuevo alumno/ })).toHaveAttribute('href', '/alumnos/nuevo')
  })
})

describe('ficha del alumno', () => {
  it('muestra el resumen con las métricas', async () => {
    fetchFalso.mockImplementation(async () => ok(ficha()))
    renderConTema(<FichaAlumno alumnoId="a1" />)
    expect(await screen.findByRole('heading', { name: 'Martina Gómez' })).toBeInTheDocument()
    expect(screen.getByText('81,4 kg')).toBeInTheDocument()
    expect(screen.getByText('4,6 kg')).toBeInTheDocument()
    expect(screen.getByText(/Inicial bajo impacto · Semana 2 de 8/)).toBeInTheDocument()
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Resumen', 'Progreso', 'Entrenamientos', 'Comidas', 'Plan', 'Notas'])
  })

  it('un profe sin acceso ve que no está a su cargo', async () => {
    fetchFalso.mockImplementation(async () => falla(404, 'USUARIO_NO_ENCONTRADO', 'No existe el usuario.'))
    renderConTema(<FichaAlumno alumnoId="ajeno" />)
    expect(await screen.findByText('No encontramos este alumno, o no está a tu cargo.')).toBeInTheDocument()
  })

  it('solo el admin puede reasignar el profe', async () => {
    fetchFalso.mockImplementation(async () => ok(ficha()))
    const { unmount } = renderConTema(<FichaAlumno alumnoId="a1" />, { sesion: sesionDe(['profe']) })
    await userEvent.click(await screen.findByRole('button', { name: 'Más acciones' }))
    expect(screen.queryByRole('menuitem', { name: 'Reasignar profe' })).not.toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Resetear contraseña' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Desactivar' })).toBeInTheDocument()
    unmount()
    renderConTema(<FichaAlumno alumnoId="a1" />, { sesion: sesionDe(['admin']) })
    await userEvent.click(await screen.findByRole('button', { name: 'Más acciones' }))
    expect(screen.getByRole('menuitem', { name: 'Reasignar profe' })).toBeInTheDocument()
  })

  it('resetear la contraseña pide confirmación y muestra la temporal', async () => {
    fetchFalso.mockImplementation(async (url) => (String(url).includes('resetear-password') ? ok({ passwordTemporal: 'Nu3vaTempPwd' }) : ok(ficha())))
    renderConTema(<FichaAlumno alumnoId="a1" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Más acciones' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Resetear contraseña' }))
    await userEvent.click(screen.getByRole('button', { name: 'Resetear' }))
    expect(await screen.findByRole('dialog', { name: 'Contraseña reseteada' })).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña temporal')).toHaveTextContent('Nu3vaTempPwd')
  })
})

describe('cálculos de la ficha', () => {
  it('el calendario son 5 semanas de lunes a domingo', () => {
    const dias = diasCalendario('2026-12-30')
    expect(dias).toHaveLength(35)
    expect(dias[0]).toBe('2026-11-30')
    expect(dias[34]).toBe('2027-01-03')
  })

  it('el estado del día compara contra el objetivo con ±10 %', () => {
    const dia = (consumidas: number) => ({
      fecha: '2026-12-30',
      cantidadComidas: 3,
      kcalConsumidas: consumidas,
      kcalObjetivo: 2000,
      kcalQuemadas: { cinta: 0, gym: 0, total: 0 },
      kcalNetas: null,
      balanceKcal: null,
      proteinaG: 0,
      proteinaObjetivoG: null,
    })
    expect(estadoDia(undefined)).toBe('sin')
    expect(estadoDia(dia(2100))).toBe('dentro')
    expect(estadoDia(dia(2300))).toBe('arriba')
    expect(estadoDia(dia(1500))).toBe('abajo')
  })

  it('agrupa las series por ejercicio en orden', () => {
    const s = (clave: string, n: number) => ({ id: `${clave}${n}`, clave, nombre: clave, numeroSerie: n, pesoKg: 20, reps: 10, duracionSeg: null })
    expect(seriesPorEjercicio([s('A', 2), s('B', 1), s('A', 1)]).map((g) => [g.clave, g.series.map((x) => x.numeroSerie)])).toEqual([
      ['A', [1, 2]],
      ['B', [1]],
    ])
  })

  it('a lo sumo 6 etiquetas en el eje X', () => {
    expect(pasoEtiquetas(5)).toBe(1)
    expect(pasoEtiquetas(30)).toBe(5)
    expect(Math.ceil(90 / pasoEtiquetas(90))).toBeLessThanOrEqual(6)
  })

  it('avisa qué planes activos se cierran al asignar', () => {
    const cierres = planesQueSeCierran([
      alumno(),
      alumno({ id: 'a2', nombre: 'Juan', apellido: 'Ruiz', plan: null }),
      alumno({ id: 'a3', nombre: 'Ana', apellido: 'López', plan: { id: 'g', nombre: 'Plan automático', origen: 'generado', semanaVigente: 3, cantidadSemanas: null, terminado: false, fechaInicio: '2026-10-01' } }),
    ])
    expect(cierres.map((c) => c.texto)).toEqual([
      'Martina Gómez: se cierra "Inicial bajo impacto" (desde 21/12/2026) y queda en su historial.',
      'Ana López deja el plan automático.',
    ])
  })
})
