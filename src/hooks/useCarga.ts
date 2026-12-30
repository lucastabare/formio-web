'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { mensajeDeError } from '@/lib/notificar'

export interface Carga<T> {
  datos: T | null
  cargando: boolean
  error: string | null
  /** El error tal como llegó (ErrorApi con status y código), para distinguir un 404. */
  errorOriginal: unknown
  recargar: () => void
  setDatos: (datos: T | null) => void
}

/** Carga datos de la API al montar (y cuando cambian las dependencias), con estado de carga y error. */
export function useCarga<T>(cargar: () => Promise<T>, dependencias: readonly unknown[]): Carga<T> {
  const [datos, setDatos] = useState<T | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorOriginal, setErrorOriginal] = useState<unknown>(null)
  const [version, setVersion] = useState(0)
  const ref = useRef(cargar)
  ref.current = cargar
  const clave = JSON.stringify(dependencias)

  useEffect(() => {
    let vigente = true
    setCargando(true)
    setError(null)
    setErrorOriginal(null)
    ref
      .current()
      .then((d) => vigente && setDatos(d))
      .catch((e: unknown) => {
        if (!vigente) return
        setError(mensajeDeError(e))
        setErrorOriginal(e)
      })
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
    }
  }, [clave, version])

  const recargar = useCallback(() => setVersion((v) => v + 1), [])
  return { datos, cargando, error, errorOriginal, recargar, setDatos }
}
