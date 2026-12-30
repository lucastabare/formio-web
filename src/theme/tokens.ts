/**
 * Tokens de "Carbon & Crimson", los mismos de la app Android. Ningún color hexadecimal fuera de este archivo.
 */
export const colores = {
  fondo: '#09090B',
  card: '#121215',
  superficie: '#1C1C21',
  superficieHover: '#24242A',
  borde: '#27272A',
  rojo: '#DC2626',
  rojoHighlight: '#F87171',
  rojoProfundo: '#991B1B',
  rojoIndicador: '#2A1215',
  texto: '#F4F4F5',
  textoSecundario: '#A1A1AA',
  textoDeshabilitado: '#52525B',
  exito: '#22C55E',
  advertencia: '#F59E0B',
  info: '#60A5FA',
  negro: '#000000',
} as const

/** Pilares: los mismos colores en gráficos, chips e íconos de cada uno. */
export const pilares = {
  entrenamiento: '#EF4444',
  peso: '#E4E4E7',
  comidas: '#F59E0B',
} as const

/** Degradado metálico 135° del botón principal y del logo. */
export const degradadoPrincipal = 'linear-gradient(135deg, #EF4444 0%, #B91C1C 55%, #7F1D1D 100%)'
export const degradadoPrincipalHover = 'linear-gradient(135deg, #F87171 0%, #DC2626 55%, #991B1B 100%)'

export const radios = { card: 8, control: 6 } as const

export const anchoSidebar = { expandido: 248, colapsado: 72 } as const
