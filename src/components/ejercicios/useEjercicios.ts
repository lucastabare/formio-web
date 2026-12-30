'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/cliente'
import { mensajeDeError } from '@/lib/notificar'
import type { EjercicioResumen, OrigenEjercicio, Paginado } from '@/lib/tipos'

export interface FiltroEjercicios {
  buscar: string
  grupoMuscular: string
  equipamiento: string
  origen: OrigenEjercicio | ''
}

export const FILTRO_VACIO: FiltroEjercicios = { buscar: '', grupoMuscular: '', equipamiento: '', origen: '' }

export const TAMANIO_PAGINA = 30

export const parametrosEjercicios = (f: FiltroEjercicios, pagina: number) => ({
  buscar: f.buscar.trim() || undefined,
  grupoMuscular: f.grupoMuscular || undefined,
  equipamiento: f.equipamiento || undefined,
  origen: f.origen || undefined,
  pagina,
  tamanio: TAMANIO_PAGINA,
})

/** Listado con paginación infinita: cada cambio de filtro empieza de cero; `cargarMas` agrega la página siguiente. */
export function useEjercicios(filtro: FiltroEjercicios) {
  const clave = JSON.stringify(filtro)
  // La página va atada al filtro: si el filtro cambia, la página vuelve a 1 en el mismo render (sin pedir una página vieja).
  const [estado, setEstado] = useState({ clave, pagina: 1 })
  const pagina = estado.clave === clave ? estado.pagina : 1
  const [items, setItems] = useState<EjercicioResumen[]>([])
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let vigente = true
    setCargando(true)
    setError(null)
    if (pagina === 1) setItems([])
    api
      .get<Paginado<EjercicioResumen>>('/ejercicios', parametrosEjercicios(JSON.parse(clave) as FiltroEjercicios, pagina))
      .then((r) => {
        if (!vigente) return
        setTotal(r.total)
        setItems((anteriores) => (pagina === 1 ? r.items : [...anteriores, ...r.items.filter((i) => !anteriores.some((a) => a.id === i.id))]))
      })
      .catch((e: unknown) => vigente && setError(mensajeDeError(e)))
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
    }
  }, [clave, pagina, version])

  const hayMas = items.length < total
  const cargarMas = useCallback(() => {
    if (!cargando && hayMas) setEstado({ clave, pagina: pagina + 1 })
  }, [cargando, hayMas, clave, pagina])
  const recargar = useCallback(() => {
    setEstado({ clave, pagina: 1 })
    setVersion((v) => v + 1)
  }, [clave])

  return { items, total, cargando, error, hayMas, cargarMas, recargar }
}
