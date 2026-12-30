import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sidebar } from '@/components/layout/Sidebar'
import { MenuUsuario } from '@/components/layout/MenuUsuario'
import { itemsDeMenu } from '@/components/layout/menu'
import { renderConTema, sesionDe } from './utils/render'

describe('menú por rol', () => {
  it('un profe no ve las opciones de admin', () => {
    renderConTema(<Sidebar variante="permanente" />, { sesion: sesionDe(['profe']) })
    expect(screen.getByRole('link', { name: /Alumnos/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Plantillas/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Profes/ })).not.toBeInTheDocument()
  })

  it('el admin ve Profes', () => {
    renderConTema(<Sidebar variante="permanente" />, { sesion: sesionDe(['admin', 'alumno']) })
    expect(screen.getByRole('link', { name: /Profes/ })).toHaveAttribute('href', '/profes')
  })

  it('itemsDeMenu filtra por rol', () => {
    expect(itemsDeMenu(['profe']).map((i) => i.id)).toEqual(['dashboard', 'alumnos', 'plantillas', 'ejercicios'])
    expect(itemsDeMenu(['admin']).map((i) => i.id)).toContain('profes')
  })

  it('el botón de colapsar está arriba y deja solo íconos con nombre accesible', async () => {
    const { store } = renderConTema(<Sidebar variante="permanente" />)
    const navegacion = screen.getByRole('navigation', { name: 'Menú principal' })
    const colapsar = screen.getByRole('button', { name: 'Colapsar menú' })
    const primerLink = screen.getByRole('link', { name: /Dashboard/ })
    // El botón aparece antes que los ítems del menú (arriba, junto al logo).
    expect(colapsar.compareDocumentPosition(primerLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(navegacion).toContainElement(colapsar)
    await userEvent.click(colapsar)
    expect(store.getState().ui.sidebar).toBe('mini')
    expect(screen.getByRole('button', { name: 'Expandir menú' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Alumnos' })).toBeInTheDocument()
    expect(screen.queryByText('Alumnos')).not.toBeInTheDocument()
  })

  it('el menú del usuario muestra nombre, rol, Mi cuenta y Cerrar sesión', async () => {
    renderConTema(<MenuUsuario />, { sesion: sesionDe(['admin', 'alumno']) })
    await userEvent.click(screen.getByRole('button', { name: 'Menú del usuario' }))
    expect(screen.getByRole('menuitem', { name: 'Mi cuenta' })).toHaveAttribute('href', '/mi-cuenta')
    expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toBeInTheDocument()
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0)
  })
})
