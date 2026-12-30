import type { Sesion } from '@/lib/sesion'

export interface EstadoSesion {
  usuario: Sesion | null
}

export const estadoSesionInicial: EstadoSesion = { usuario: null }

export const sesionModel = {
  state: estadoSesionInicial,
  reducers: {
    setUsuario: (state: EstadoSesion, usuario: Sesion | null): EstadoSesion => ({ ...state, usuario }),
    actualizarDatos: (state: EstadoSesion, datos: { nombre: string; apellido: string }): EstadoSesion =>
      state.usuario ? { ...state, usuario: { ...state.usuario, ...datos } } : state,
    limpiar: (): EstadoSesion => estadoSesionInicial,
  },
}
