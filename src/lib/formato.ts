import { dayjs, ZONA } from './fechas'

const SIN_DATO = '—'

const numeroAr = (decimales: number) =>
  new Intl.NumberFormat('es-AR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })

/** "101,0" (coma decimal, punto de miles). */
export function numero(valor: number | null | undefined, decimales = 0): string {
  return valor === null || valor === undefined || Number.isNaN(valor) ? SIN_DATO : numeroAr(decimales).format(valor)
}

export const kg = (valor: number | null | undefined) => (valor === null || valor === undefined ? SIN_DATO : `${numero(valor, 1)} kg`)
export const kcal = (valor: number | null | undefined) => (valor === null || valor === undefined ? SIN_DATO : `${numero(valor)} kcal`)
export const gramos = (valor: number | null | undefined) => (valor === null || valor === undefined ? SIN_DATO : `${numero(valor)} g`)
export const porcentaje = (valor: number | null | undefined, decimales = 0) =>
  valor === null || valor === undefined ? SIN_DATO : `${numero(valor, decimales)} %`

/** Fechas de la API: DateOnly "2026-12-30" o DateTime sin zona (UTC en las de auditoría, Córdoba en las del alumno). */
export function fecha(valor: string | null | undefined): string {
  if (!valor) return SIN_DATO
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return dayjs(valor, 'YYYY-MM-DD').format('DD/MM/YYYY')
  return dayjs(valor).format('DD/MM/YYYY')
}

/** Fecha y hora de un instante guardado en UTC (altas, notas, último login). */
export function fechaHoraUtc(valor: string | null | undefined): string {
  if (!valor) return SIN_DATO
  const conZona = /[zZ]|[+-]\d\d:?\d\d$/.test(valor) ? valor : `${valor}Z`
  return dayjs(conZona).tz(ZONA).format('DD/MM/YYYY HH:mm')
}

/** "lunes 30/12" para días de la semana. */
export const diaCorto = (valor: string) => dayjs(valor, 'YYYY-MM-DD').format('ddd DD/MM')

export const nombreCompleto = (p: { nombre: string; apellido: string } | null | undefined) =>
  p ? `${p.nombre} ${p.apellido}`.trim() : SIN_DATO

export const iniciales = (p: { nombre: string; apellido: string }) =>
  `${p.nombre.charAt(0)}${p.apellido.charAt(0)}`.toUpperCase()

export const DIAS_SEMANA = [
  { valor: 'lunes', etiqueta: 'Lunes' },
  { valor: 'martes', etiqueta: 'Martes' },
  { valor: 'miercoles', etiqueta: 'Miércoles' },
  { valor: 'jueves', etiqueta: 'Jueves' },
  { valor: 'viernes', etiqueta: 'Viernes' },
  { valor: 'sabado', etiqueta: 'Sábado' },
  { valor: 'domingo', etiqueta: 'Domingo' },
] as const

export const etiquetaDia = (valor: string | null | undefined) => DIAS_SEMANA.find((d) => d.valor === valor)?.etiqueta ?? 'Sin día'

export const OBJETIVOS = [
  { valor: 'bajarDePeso', etiqueta: 'Bajar de peso' },
  { valor: 'fuerza', etiqueta: 'Fuerza' },
  { valor: 'general', etiqueta: 'General' },
] as const

export const NIVELES = [
  { valor: 'principiante', etiqueta: 'Principiante' },
  { valor: 'intermedio', etiqueta: 'Intermedio' },
  { valor: 'avanzado', etiqueta: 'Avanzado' },
] as const

export const etiquetaObjetivo = (v: string) => OBJETIVOS.find((o) => o.valor === v)?.etiqueta ?? v
export const etiquetaNivel = (v: string) => NIVELES.find((o) => o.valor === v)?.etiqueta ?? v

export const ORIGENES_EJERCICIO = [
  { valor: 'catalogo', etiqueta: 'Catálogo' },
  { valor: 'global', etiqueta: 'Global' },
  { valor: 'propio', etiqueta: 'Propio' },
] as const

export const etiquetaOrigen = (v: string) => ORIGENES_EJERCICIO.find((o) => o.valor === v)?.etiqueta ?? v
