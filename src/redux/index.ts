import { init } from '@rematch/core'
import type { Store } from 'redux'
import { useDispatch, useSelector } from 'react-redux'
import type { Sesion } from '@/lib/sesion'
import { sesionModel, type EstadoSesion } from './sesionModel'
import { uiModel, estadoUiInicial, type EstadoSidebar, type EstadoUi, type Miga } from './uiModel'

export interface RootState {
  sesion: EstadoSesion
  ui: EstadoUi
}

export interface DispatchSesion {
  setUsuario: (usuario: Sesion | null) => void
  actualizarDatos: (datos: { nombre: string; apellido: string }) => void
  limpiar: () => void
}

export interface DispatchUi {
  setSidebar: (valor: EstadoSidebar) => void
  alternarSidebar: () => void
  abrirDrawer: () => void
  cerrarDrawer: () => void
  setEncabezado: (encabezado: { titulo: string; migas?: Miga[] }) => void
}

export interface AppDispatch {
  sesion: DispatchSesion
  ui: DispatchUi
}

export type StoreApp = Store<RootState> & { dispatch: AppDispatch }

const inicializar = init as unknown as (configuracion: unknown) => StoreApp

/** Un store por árbol de React: la sesión llega del server (cookie firmada) ya en el primer render. */
export function crearStore(usuario: Sesion | null, sidebar: EstadoSidebar = 'expandido'): StoreApp {
  return inicializar({
    models: { sesion: sesionModel, ui: uiModel },
    redux: {
      initialState: { sesion: { usuario }, ui: { ...estadoUiInicial, sidebar } },
      devtoolOptions: { name: 'Formio' },
    },
  })
}

export const useAppSelector = <T>(selector: (estado: RootState) => T) => useSelector<RootState, T>(selector)
export const useAppDispatch = () => useDispatch() as unknown as AppDispatch

export const useUsuario = () => useAppSelector((e) => e.sesion.usuario)

export type { EstadoSesion, EstadoUi, EstadoSidebar, Miga }
