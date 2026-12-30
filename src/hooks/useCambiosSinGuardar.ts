'use client'

import { useEffect } from 'react'

export const MENSAJE_SIN_GUARDAR = 'Tenés cambios sin guardar. ¿Salir igual?'

/**
 * Avisa al salir con cambios sin guardar: al cerrar o recargar la pestaña (beforeunload) y al tocar un link
 * interno (el App Router no tiene un bloqueo de navegación propio).
 */
export function useCambiosSinGuardar(sucio: boolean) {
  useEffect(() => {
    if (!sucio) return
    const antesDeSalir = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const enlace = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!enlace || enlace.target === '_blank') return
      const destino = new URL(enlace.href, window.location.href)
      if (destino.origin !== window.location.origin || destino.pathname === window.location.pathname) return
      if (!window.confirm(MENSAJE_SIN_GUARDAR)) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', antesDeSalir)
    document.addEventListener('click', alClic, true)
    return () => {
      window.removeEventListener('beforeunload', antesDeSalir)
      document.removeEventListener('click', alClic, true)
    }
  }, [sucio])
}
