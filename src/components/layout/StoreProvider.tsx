'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'
import { crearStore } from '@/redux'
import type { Sesion } from '@/lib/sesion'

const CLAVE_SIDEBAR = 'formio.sidebar'

export function StoreProvider({ sesion, children }: { sesion: Sesion | null; children: ReactNode }) {
  const [store] = useState(() => crearStore(sesion))

  // El estado del sidebar se recuerda entre visitas (solo en el navegador, después de hidratar).
  useEffect(() => {
    const guardado = window.localStorage.getItem(CLAVE_SIDEBAR)
    if (guardado === 'mini' || guardado === 'expandido') store.dispatch.ui.setSidebar(guardado)
    let anterior = store.getState().ui.sidebar
    return store.subscribe(() => {
      const actual = store.getState().ui.sidebar
      if (actual !== anterior) {
        anterior = actual
        window.localStorage.setItem(CLAVE_SIDEBAR, actual)
      }
    })
  }, [store])

  return <Provider store={store}>{children}</Provider>
}
