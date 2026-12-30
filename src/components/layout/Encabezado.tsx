'use client'

import { useEffect } from 'react'
import { useAppDispatch, type Miga } from '@/redux'

/** Fija el título (y las migas) de la topbar para la página actual. No renderiza nada. */
export function Encabezado({ titulo, migas }: { titulo: string; migas?: Miga[] }) {
  const dispatch = useAppDispatch()
  const clave = JSON.stringify(migas ?? [])
  useEffect(() => {
    dispatch.ui.setEncabezado({ titulo, migas: JSON.parse(clave) as Miga[] })
    document.title = titulo ? `${titulo} · Formio` : 'Formio'
  }, [dispatch, titulo, clave])
  return null
}
