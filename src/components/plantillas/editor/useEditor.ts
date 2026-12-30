'use client'

import { useMemo, useState } from 'react'
import { campoApi, huella, validarArbol, type Errores, type SemanaEditor } from '@/lib/arbol'
import { ErrorApi } from '@/lib/cliente'

/**
 * Estado del editor: datos de cabecera + árbol, la versión guardada (para "Cambios sin guardar" y Descartar) y los
 * errores (los del navegador, visibles después del primer intento de guardar, más los que devuelva la API).
 */
export function useEditor<D>(inicial: { datos: D; semanas: SemanaEditor[] }, validarDatos: (d: D) => Errores) {
  const [base, setBase] = useState(inicial)
  const [datos, setDatosEstado] = useState(inicial.datos)
  const [semanas, setSemanasEstado] = useState(inicial.semanas)
  const [intentado, setIntentado] = useState(false)
  const [erroresServidor, setErroresServidor] = useState<Errores>({})
  const [semanaActiva, setSemanaActiva] = useState(0)

  const erroresLocales = useMemo(() => ({ ...validarDatos(datos), ...validarArbol(semanas) }), [datos, semanas, validarDatos])
  const errores = intentado ? { ...erroresServidor, ...erroresLocales } : erroresServidor
  const sucio = huella(datos, semanas) !== huella(base.datos, base.semanas)

  const setDatos = (d: D) => {
    setDatosEstado(d)
    setErroresServidor({})
  }
  const setSemanas = (s: SemanaEditor[]) => {
    setSemanasEstado(s)
    setErroresServidor({})
  }

  /** Antes de guardar: marca el intento y, si hay errores, va a la primera semana con problemas. */
  const validarParaGuardar = () => {
    setIntentado(true)
    const claves = Object.keys(erroresLocales)
    const conSemana = claves.map((k) => /^semanas\[(\d+)\]/.exec(k)?.[1]).find((x) => x !== undefined)
    if (conSemana !== undefined) setSemanaActiva(Number(conSemana))
    return claves.length === 0
  }

  /** Errores de validación de la API (400) por campo. Devuelve el mensaje general si no hay campos. */
  const aplicarErrorServidor = (e: unknown): string | null => {
    if (e instanceof ErrorApi && e.detalles.length > 0) {
      const porCampo: Errores = {}
      e.detalles.forEach((d) => {
        const c = campoApi(d.campo || 'general')
        if (!porCampo[c]) porCampo[c] = d.mensaje
      })
      setErroresServidor(porCampo)
      const conSemana = Object.keys(porCampo).map((k) => /^semanas\[(\d+)\]/.exec(k)?.[1]).find((x) => x !== undefined)
      if (conSemana !== undefined) setSemanaActiva(Number(conSemana))
      return porCampo.general ?? null
    }
    return e instanceof Error ? e.message : 'No se pudo guardar.'
  }

  const guardado = (nuevo: { datos: D; semanas: SemanaEditor[] }) => {
    setBase(nuevo)
    setDatosEstado(nuevo.datos)
    setSemanasEstado(nuevo.semanas)
    setIntentado(false)
    setErroresServidor({})
  }

  const descartar = () => {
    setDatosEstado(base.datos)
    setSemanasEstado(base.semanas)
    setIntentado(false)
    setErroresServidor({})
  }

  return {
    datos,
    setDatos,
    semanas,
    setSemanas,
    errores,
    cantidadErrores: intentado ? Object.keys(erroresLocales).length : Object.keys(erroresServidor).length,
    sucio,
    semanaActiva,
    setSemanaActiva,
    validarParaGuardar,
    aplicarErrorServidor,
    guardado,
    descartar,
  }
}
