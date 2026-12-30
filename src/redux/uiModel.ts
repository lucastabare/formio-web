export type EstadoSidebar = 'expandido' | 'mini'

export interface Miga {
  etiqueta: string
  href?: string
}

export interface EstadoUi {
  sidebar: EstadoSidebar
  drawerAbierto: boolean
  titulo: string
  migas: Miga[]
}

export const estadoUiInicial: EstadoUi = { sidebar: 'expandido', drawerAbierto: false, titulo: '', migas: [] }

export const uiModel = {
  state: estadoUiInicial,
  reducers: {
    setSidebar: (state: EstadoUi, sidebar: EstadoSidebar): EstadoUi => ({ ...state, sidebar }),
    alternarSidebar: (state: EstadoUi): EstadoUi => ({ ...state, sidebar: state.sidebar === 'expandido' ? 'mini' : 'expandido' }),
    abrirDrawer: (state: EstadoUi): EstadoUi => ({ ...state, drawerAbierto: true }),
    cerrarDrawer: (state: EstadoUi): EstadoUi => ({ ...state, drawerAbierto: false }),
    setEncabezado: (state: EstadoUi, encabezado: { titulo: string; migas?: Miga[] }): EstadoUi => ({
      ...state,
      titulo: encabezado.titulo,
      migas: encabezado.migas ?? [],
    }),
  },
}
