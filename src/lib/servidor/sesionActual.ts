import 'server-only'
import { cookies } from 'next/headers'
import { leerSesion, type Sesion } from '../sesion'
import { configServidor } from './config'
import { COOKIE_SESION } from './cookies'

/** La sesión de la cookie firmada, para server components y layouts. */
export async function sesionActual(): Promise<Sesion | null> {
  const almacen = await cookies()
  return leerSesion(almacen.get(COOKIE_SESION)?.value, configServidor().secreto).catch(() => null)
}
