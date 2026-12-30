/**
 * Cada cuántos puntos mostrar una etiqueta del eje X para que entren 5 o 6 como máximo y nunca se encimen
 * (la misma regla que la app Android).
 */
export function pasoEtiquetas(cantidad: number, maximo = 6): number {
  if (cantidad <= maximo) return 1
  return Math.ceil(cantidad / maximo)
}

/** Índices que llevan etiqueta: el primero y después cada `paso`. */
export const lleva = (indice: number, paso: number) => indice % paso === 0
