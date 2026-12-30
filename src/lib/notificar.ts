/** Toasts de éxito o error. Los muestra <Toasts/> (layout raíz); nadie usa Snackbar suelto. */
export type TipoAviso = 'success' | 'error' | 'info'

export interface Aviso {
  id: number
  tipo: TipoAviso
  texto: string
}

type Oyente = (aviso: Aviso) => void
const oyentes = new Set<Oyente>()
let siguiente = 1

export function suscribirAvisos(oyente: Oyente) {
  oyentes.add(oyente)
  return () => {
    oyentes.delete(oyente)
  }
}

function emitir(tipo: TipoAviso, texto: string) {
  const aviso = { id: siguiente++, tipo, texto }
  oyentes.forEach((o) => o(aviso))
}

export const notificar = {
  exito: (texto: string) => emitir('success', texto),
  error: (texto: string) => emitir('error', texto),
  info: (texto: string) => emitir('info', texto),
}

export const mensajeDeError = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Algo salió mal. Reintentá en un momento.'
