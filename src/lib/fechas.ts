import dayjs from 'dayjs'
import 'dayjs/locale/es'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)
dayjs.locale('es')

export const ZONA = 'America/Argentina/Cordoba'

export { dayjs }

/** Hoy en Córdoba como YYYY-MM-DD. */
export const hoyIso = (ahora: Date = new Date()) => dayjs(ahora).tz(ZONA).format('YYYY-MM-DD')

/** El próximo lunes (si hoy es lunes, el de la semana que viene) como YYYY-MM-DD. */
export function proximoLunes(ahora: Date = new Date()): string {
  const hoy = dayjs(ahora).tz(ZONA)
  const dia = hoy.day() // 0 domingo … 6 sábado
  const faltan = dia === 0 ? 1 : 8 - dia
  return hoy.add(faltan, 'day').format('YYYY-MM-DD')
}

/** Suma días a una fecha YYYY-MM-DD. */
export const sumarDias = (fecha: string, dias: number) => dayjs(fecha, 'YYYY-MM-DD').add(dias, 'day').format('YYYY-MM-DD')

/** Lunes de la semana de una fecha YYYY-MM-DD. */
export function lunesDe(fecha: string): string {
  const d = dayjs(fecha, 'YYYY-MM-DD')
  const dia = d.day()
  return d.subtract(dia === 0 ? 6 : dia - 1, 'day').format('YYYY-MM-DD')
}
