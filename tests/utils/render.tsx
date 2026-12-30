import type { ReactElement, ReactNode } from 'react'
import { render } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import { Provider } from 'react-redux'
import { tema } from '@/theme/tema'
import { crearStore } from '@/redux'
import type { Sesion } from '@/lib/sesion'

export const sesionDe = (roles: string[], extra: Partial<Sesion> = {}): Sesion => ({
  id: 'u1',
  nombre: 'Lucía',
  apellido: 'Pérez',
  email: 'lucia@formio.test',
  roles,
  debeCambiarPassword: false,
  exp: Math.floor(Date.now() / 1000) + 3600,
  ...extra,
})

export function renderConTema(ui: ReactElement, { sesion = sesionDe(['profe']) }: { sesion?: Sesion | null } = {}) {
  const store = crearStore(sesion)
  const Envoltorio = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <ThemeProvider theme={tema}>{children}</ThemeProvider>
    </Provider>
  )
  return { store, ...render(ui, { wrapper: Envoltorio }) }
}

/** Respuesta envelope de la API tal como la devuelve el BFF. */
export const ok = <T,>(data: T, status = 200) =>
  new Response(JSON.stringify({ success: true, data, error: null }), { status, headers: { 'Content-Type': 'application/json' } })

export const falla = (status: number, code: string, message = 'Error', details: { campo: string; mensaje: string }[] = []) =>
  new Response(JSON.stringify({ success: false, data: null, error: { code, message, details } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
