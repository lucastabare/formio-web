export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_BYTES_IMAGEN = 2 * 1024 * 1024

/** Mismas reglas que la API: jpg, png o webp de hasta 2 MB (la API además la redimensiona a 800 px). */
export function validarImagen(archivo: File): string | null {
  if (!(TIPOS_IMAGEN as readonly string[]).includes(archivo.type)) return 'Tiene que ser una imagen JPG, PNG o WEBP.'
  if (archivo.size > MAX_BYTES_IMAGEN) return 'La imagen no puede pesar más de 2 MB.'
  return null
}

/** Estado de cada una de las 2 imágenes en el formulario. */
export type ImagenSlot =
  | { tipo: 'vacia' }
  | { tipo: 'actual'; url: string }
  | { tipo: 'nueva'; archivo: File; vista: string }
  | { tipo: 'quitada'; url: string }

/** Qué hay que mandar a la API al guardar: subir las nuevas y borrar las quitadas. */
export function cambiosImagenes(slots: ImagenSlot[]): { subir: { numero: number; archivo: File }[]; quitar: number[] } {
  const subir: { numero: number; archivo: File }[] = []
  const quitar: number[] = []
  slots.forEach((s, i) => {
    if (s.tipo === 'nueva') subir.push({ numero: i + 1, archivo: s.archivo })
    if (s.tipo === 'quitada') quitar.push(i + 1)
  })
  return { subir, quitar }
}
