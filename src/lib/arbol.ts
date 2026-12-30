/**
 * Árbol del editor de plantillas y planes (12.4): semanas → rutinas → ejercicios. Operaciones puras (devuelven un
 * árbol nuevo) y la misma validación que la API (ArbolPlan.Validar), con los mismos nombres de campo, así los errores
 * se muestran inline antes de guardar y también los que devuelva la API.
 */
import type { DiaSemana, EjercicioArbol, EjercicioResumen, SemanaArbol } from './tipos'

export const LIMITES = {
  semanas: 52,
  rutinasPorSemana: 7,
  ejerciciosPorRutina: 30,
  indicacion: 200,
  nombreRutina: 80,
  series: [1, 10],
  reps: [1, 100],
  minutos: [1, 180],
  segundos: [1, 600],
  descanso: [0, 600],
} as const

export const POR_DEFECTO = { series: 3, repsMin: 10, repsMax: 12, descansoSeg: 90 } as const

export type TipoPrescripcion = 'reps' | 'min' | 'seg'

export interface EjercicioEditor {
  clave: string
  id: string | null
  ejercicioId: string
  nombre: string
  grupoMuscular: string | null
  miniatura: string | null
  imagenes: string[]
  series: number | null
  repsMin: number | null
  repsMax: number | null
  duracionMin: number | null
  duracionSeg: number | null
  descansoSeg: number | null
  indicacion: string
}

export interface RutinaEditor {
  clave: string
  id: string | null
  letra: string
  nombre: string
  diaSugerido: DiaSemana | null
  ejercicios: EjercicioEditor[]
}

export interface SemanaEditor {
  clave: string
  rutinas: RutinaEditor[]
}

let contador = 0
export const nuevaClave = (prefijo = 'k') => `${prefijo}${++contador}-${Math.random().toString(36).slice(2, 7)}`

const vacioANull = (id: string | null | undefined) => (id ? id : null)

export function desdeApi(semanas: SemanaArbol[]): SemanaEditor[] {
  return semanas.map((s) => ({
    clave: nuevaClave('s'),
    rutinas: s.rutinas.map((r) => ({
      clave: nuevaClave('r'),
      id: vacioANull(r.id),
      letra: r.letra,
      nombre: r.nombre,
      diaSugerido: r.diaSugerido,
      ejercicios: r.ejercicios.map((e) => ({
        clave: nuevaClave('e'),
        id: vacioANull(e.id),
        ejercicioId: e.ejercicioId,
        nombre: e.nombre,
        grupoMuscular: e.grupoMuscular,
        miniatura: e.miniatura,
        imagenes: e.imagenes,
        series: e.series,
        repsMin: e.repsMin,
        repsMax: e.repsMax,
        duracionMin: e.duracionMin,
        duracionSeg: e.duracionSeg,
        descansoSeg: e.descansoSeg,
        indicacion: e.indicacion ?? '',
      })),
    })),
  }))
}

/** Cuerpo `semanas` para PUT /api/plantillas/{id} o /api/alumnos/{id}/plan. */
export function aApi(semanas: SemanaEditor[]) {
  return semanas.map((s) => ({
    rutinas: s.rutinas.map((r) => ({
      id: r.id,
      letra: r.letra.trim().toUpperCase(),
      nombre: r.nombre.trim(),
      diaSugerido: r.diaSugerido,
      ejercicios: r.ejercicios.map((e) => ({
        id: e.id,
        ejercicioId: e.ejercicioId,
        series: e.series ?? 0,
        repsMin: e.repsMin,
        repsMax: e.repsMax,
        duracionMin: e.duracionMin,
        duracionSeg: e.duracionSeg,
        descansoSeg: e.descansoSeg ?? 0,
        indicacion: e.indicacion.trim() || null,
      })),
    })),
  }))
}

/** De vuelta a la forma de lectura (para la vista previa). */
export function aVista(semanas: SemanaEditor[]): SemanaArbol[] {
  return semanas.map((s, i) => ({
    numero: i + 1,
    rutinas: s.rutinas.map((r) => ({
      id: r.id ?? r.clave,
      letra: r.letra.toUpperCase(),
      nombre: r.nombre,
      diaSugerido: r.diaSugerido,
      ejercicios: r.ejercicios.map(
        (e): EjercicioArbol => ({ ...e, id: e.id ?? e.clave, series: e.series ?? 0, descansoSeg: e.descansoSeg ?? 0, indicacion: e.indicacion || null }),
      ),
    })),
  }))
}

export const tipoDe = (e: Pick<EjercicioEditor, 'duracionMin' | 'duracionSeg'>): TipoPrescripcion =>
  e.duracionMin !== null ? 'min' : e.duracionSeg !== null ? 'seg' : 'reps'

/** La primera letra A–Z (o AA, AB…) libre, como la API. */
export function siguienteLetra(usadas: string[]): string {
  const ocupadas = new Set(usadas.map((u) => u.trim().toUpperCase()))
  const abc = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))
  for (const l of abc) if (!ocupadas.has(l)) return l
  for (const a of abc) for (const b of abc) if (!ocupadas.has(a + b)) return a + b
  return 'ZZ'
}

const mover = <T,>(lista: T[], desde: number, hasta: number): T[] => {
  if (desde === hasta || desde < 0 || hasta < 0 || desde >= lista.length || hasta >= lista.length) return lista
  const copia = [...lista]
  const [item] = copia.splice(desde, 1)
  copia.splice(hasta, 0, item)
  return copia
}

const conSemana = (semanas: SemanaEditor[], s: number, cambio: (sem: SemanaEditor) => SemanaEditor) => semanas.map((x, i) => (i === s ? cambio(x) : x))
const conRutina = (semanas: SemanaEditor[], s: number, r: number, cambio: (rut: RutinaEditor) => RutinaEditor) =>
  conSemana(semanas, s, (sem) => ({ ...sem, rutinas: sem.rutinas.map((x, i) => (i === r ? cambio(x) : x)) }))

const copiaEjercicio = (e: EjercicioEditor): EjercicioEditor => ({ ...e, clave: nuevaClave('e'), id: null })
const copiaRutina = (r: RutinaEditor): RutinaEditor => ({ ...r, clave: nuevaClave('r'), id: null, ejercicios: r.ejercicios.map(copiaEjercicio) })
const copiaSemana = (s: SemanaEditor): SemanaEditor => ({ clave: nuevaClave('s'), rutinas: s.rutinas.map(copiaRutina) })

export const rutinaVacia = (letra: string): RutinaEditor => ({ clave: nuevaClave('r'), id: null, letra, nombre: `Rutina ${letra}`, diaSugerido: null, ejercicios: [] })

export const ejercicioNuevo = (e: Pick<EjercicioResumen, 'id' | 'nombre' | 'grupoMuscular' | 'miniatura' | 'imagenes'>): EjercicioEditor => ({
  clave: nuevaClave('e'),
  id: null,
  ejercicioId: e.id,
  nombre: e.nombre,
  grupoMuscular: e.grupoMuscular,
  miniatura: e.miniatura,
  imagenes: e.imagenes,
  series: POR_DEFECTO.series,
  repsMin: POR_DEFECTO.repsMin,
  repsMax: POR_DEFECTO.repsMax,
  duracionMin: null,
  duracionSeg: null,
  descansoSeg: POR_DEFECTO.descansoSeg,
  indicacion: '',
})

export const ops = {
  /** Semana nueva al final, con una rutina A vacía. */
  agregarSemana: (semanas: SemanaEditor[]) => [...semanas, { clave: nuevaClave('s'), rutinas: [rutinaVacia('A')] }],
  /** Copia la semana `s` (0..N-1) al final o después de `despuesDe` (0..N-1). Sin ids, como la API. */
  duplicarSemana: (semanas: SemanaEditor[], s: number, despuesDe?: number) => {
    const copia = [...semanas]
    copia.splice(despuesDe === undefined ? semanas.length : despuesDe + 1, 0, copiaSemana(semanas[s]))
    return copia
  },
  moverSemana: (semanas: SemanaEditor[], desde: number, hasta: number) => mover(semanas, desde, hasta),
  eliminarSemana: (semanas: SemanaEditor[], s: number) => semanas.filter((_, i) => i !== s),

  agregarRutina: (semanas: SemanaEditor[], s: number) =>
    conSemana(semanas, s, (sem) => ({ ...sem, rutinas: [...sem.rutinas, rutinaVacia(siguienteLetra(sem.rutinas.map((r) => r.letra)))] })),
  /** Copia la rutina a continuación, con la siguiente letra libre. */
  duplicarRutina: (semanas: SemanaEditor[], s: number, r: number) =>
    conSemana(semanas, s, (sem) => {
      const copia = { ...copiaRutina(sem.rutinas[r]), letra: siguienteLetra(sem.rutinas.map((x) => x.letra)) }
      const rutinas = [...sem.rutinas]
      rutinas.splice(r + 1, 0, copia)
      return { ...sem, rutinas }
    }),
  moverRutina: (semanas: SemanaEditor[], s: number, desde: number, hasta: number) => conSemana(semanas, s, (sem) => ({ ...sem, rutinas: mover(sem.rutinas, desde, hasta) })),
  eliminarRutina: (semanas: SemanaEditor[], s: number, r: number) => conSemana(semanas, s, (sem) => ({ ...sem, rutinas: sem.rutinas.filter((_, i) => i !== r) })),
  actualizarRutina: (semanas: SemanaEditor[], s: number, r: number, cambios: Partial<Pick<RutinaEditor, 'letra' | 'nombre' | 'diaSugerido'>>) =>
    conRutina(semanas, s, r, (rut) => ({ ...rut, ...cambios })),

  agregarEjercicios: (semanas: SemanaEditor[], s: number, r: number, nuevos: Parameters<typeof ejercicioNuevo>[0][]) =>
    conRutina(semanas, s, r, (rut) => ({ ...rut, ejercicios: [...rut.ejercicios, ...nuevos.map(ejercicioNuevo)] })),
  duplicarEjercicio: (semanas: SemanaEditor[], s: number, r: number, e: number) =>
    conRutina(semanas, s, r, (rut) => {
      const ejercicios = [...rut.ejercicios]
      ejercicios.splice(e + 1, 0, copiaEjercicio(rut.ejercicios[e]))
      return { ...rut, ejercicios }
    }),
  moverEjercicio: (semanas: SemanaEditor[], s: number, r: number, desde: number, hasta: number) =>
    conRutina(semanas, s, r, (rut) => ({ ...rut, ejercicios: mover(rut.ejercicios, desde, hasta) })),
  eliminarEjercicio: (semanas: SemanaEditor[], s: number, r: number, e: number) =>
    conRutina(semanas, s, r, (rut) => ({ ...rut, ejercicios: rut.ejercicios.filter((_, i) => i !== e) })),
  actualizarEjercicio: (semanas: SemanaEditor[], s: number, r: number, e: number, cambios: Partial<EjercicioEditor>) =>
    conRutina(semanas, s, r, (rut) => ({ ...rut, ejercicios: rut.ejercicios.map((x, i) => (i === e ? { ...x, ...cambios } : x)) })),
  /** Cambia entre reps (mín/máx), minutos y segundos, con valores razonables para la nueva forma. */
  cambiarTipo: (semanas: SemanaEditor[], s: number, r: number, e: number, tipo: TipoPrescripcion) =>
    ops.actualizarEjercicio(
      semanas,
      s,
      r,
      e,
      tipo === 'reps'
        ? { repsMin: POR_DEFECTO.repsMin, repsMax: POR_DEFECTO.repsMax, duracionMin: null, duracionSeg: null }
        : tipo === 'min'
          ? { repsMin: null, repsMax: null, duracionMin: 20, duracionSeg: null, series: 1 }
          : { repsMin: null, repsMax: null, duracionMin: null, duracionSeg: 30 },
    ),
}

export type Errores = Record<string, string>

const fuera = (v: number | null, [min, max]: readonly [number, number]) => v === null || !Number.isInteger(v) || v < min || v > max

/** Misma validación que ArbolPlan.Validar. Las claves son los campos de la API: `semanas[0].rutinas[1].ejercicios[2].series`. */
export function validarArbol(semanas: SemanaEditor[]): Errores {
  const errores: Errores = {}
  const poner = (campo: string, mensaje: string) => {
    if (!errores[campo]) errores[campo] = mensaje
  }
  if (semanas.length === 0) {
    poner('semanas', 'Agregá al menos una semana.')
    return errores
  }
  if (semanas.length > LIMITES.semanas) poner('semanas', `Hasta ${LIMITES.semanas} semanas.`)

  semanas.forEach((semana, s) => {
    const cs = `semanas[${s}]`
    if (semana.rutinas.length === 0) {
      poner(`${cs}.rutinas`, `La semana ${s + 1} necesita al menos una rutina.`)
      return
    }
    if (semana.rutinas.length > LIMITES.rutinasPorSemana) poner(`${cs}.rutinas`, `Hasta ${LIMITES.rutinasPorSemana} rutinas por semana.`)
    const letras = new Set<string>()
    semana.rutinas.forEach((rutina, r) => {
      const cr = `${cs}.rutinas[${r}]`
      const letra = rutina.letra.trim().toUpperCase()
      if (!/^[A-Z]{1,2}$/.test(letra)) poner(`${cr}.letra`, 'La letra va de la A a la Z (hasta 2 letras).')
      else if (letras.has(letra)) poner(`${cr}.letra`, `La letra ${letra} ya está en la semana ${s + 1}.`)
      else letras.add(letra)
      if (!rutina.nombre.trim() || rutina.nombre.trim().length > LIMITES.nombreRutina) poner(`${cr}.nombre`, `El nombre de la rutina va de 1 a ${LIMITES.nombreRutina} caracteres.`)
      if (rutina.ejercicios.length === 0) {
        poner(`${cr}.ejercicios`, 'La rutina necesita al menos un ejercicio.')
        return
      }
      if (rutina.ejercicios.length > LIMITES.ejerciciosPorRutina) poner(`${cr}.ejercicios`, `Hasta ${LIMITES.ejerciciosPorRutina} ejercicios por rutina.`)
      rutina.ejercicios.forEach((e, i) => {
        const ce = `${cr}.ejercicios[${i}]`
        if (!e.ejercicioId) poner(`${ce}.ejercicioId`, 'Elegí el ejercicio.')
        if (fuera(e.series, LIMITES.series)) poner(`${ce}.series`, 'Las series van de 1 a 10.')
        const tipo = tipoDe(e)
        if (tipo === 'reps') {
          if (e.repsMin === null || e.repsMax === null) poner(`${ce}.repsMax`, 'Completá las reps mínimas y máximas.')
          if (e.repsMin !== null && fuera(e.repsMin, LIMITES.reps)) poner(`${ce}.repsMin`, 'Las reps van de 1 a 100.')
          if (e.repsMax !== null && fuera(e.repsMax, LIMITES.reps)) poner(`${ce}.repsMax`, 'Las reps van de 1 a 100.')
          else if (e.repsMin !== null && e.repsMax !== null && e.repsMin > e.repsMax) poner(`${ce}.repsMax`, 'Las reps máximas no pueden ser menos que las mínimas.')
        }
        if (tipo === 'min' && fuera(e.duracionMin, LIMITES.minutos)) poner(`${ce}.duracionMin`, 'La duración va de 1 a 180 minutos.')
        if (tipo === 'seg' && fuera(e.duracionSeg, LIMITES.segundos)) poner(`${ce}.duracionSeg`, 'La duración va de 1 a 600 segundos.')
        if (fuera(e.descansoSeg, LIMITES.descanso)) poner(`${ce}.descansoSeg`, 'El descanso va de 0 a 600 segundos.')
        if (e.indicacion.length > LIMITES.indicacion) poner(`${ce}.indicacion`, `La indicación puede tener hasta ${LIMITES.indicacion} caracteres.`)
      })
    })
  })
  return errores
}

/** Errores que caen dentro de la semana `s` (para marcar la pestaña). */
export const erroresDeSemana = (errores: Errores, s: number) => Object.keys(errores).filter((k) => k.startsWith(`semanas[${s}]`)).length

/** Normaliza los campos que devuelve la API ("Semanas[0].Rutinas[1].Letra" o camelCase) a las claves del editor. */
export const campoApi = (campo: string) =>
  campo
    .split('.')
    .map((parte) => parte.charAt(0).toLowerCase() + parte.slice(1))
    .join('.')

/** Huella del árbol para saber si hay cambios sin guardar (ignora las claves internas). */
export const huella = (datos: unknown, semanas: SemanaEditor[]) => JSON.stringify([datos, aApi(semanas)])
