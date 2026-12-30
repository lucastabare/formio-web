import localFont from 'next/font/local'

// Incluidas en el repo (src/fuentes, licencia OFL): no se descargan en el build ni en runtime.
export const fuenteTitulos = localFont({
  src: [
    { path: '../fuentes/SpaceGrotesk-500.ttf', weight: '500' },
    { path: '../fuentes/SpaceGrotesk-600.ttf', weight: '600' },
    { path: '../fuentes/SpaceGrotesk-700.ttf', weight: '700' },
  ],
  variable: '--fuente-titulos',
  display: 'swap',
})

export const fuenteTexto = localFont({
  src: [
    { path: '../fuentes/Inter-400.ttf', weight: '400' },
    { path: '../fuentes/Inter-500.ttf', weight: '500' },
    { path: '../fuentes/Inter-600.ttf', weight: '600' },
    { path: '../fuentes/Inter-700.ttf', weight: '700' },
  ],
  variable: '--fuente-texto',
  display: 'swap',
})

export const fuenteNumeros = localFont({
  src: [
    { path: '../fuentes/JetBrainsMono-400.ttf', weight: '400' },
    { path: '../fuentes/JetBrainsMono-500.ttf', weight: '500' },
    { path: '../fuentes/JetBrainsMono-700.ttf', weight: '700' },
  ],
  variable: '--fuente-numeros',
  display: 'swap',
  preload: false,
})

export const variablesFuentes = `${fuenteTitulos.variable} ${fuenteTexto.variable} ${fuenteNumeros.variable}`

export const familias = {
  titulos: 'var(--fuente-titulos), "Space Grotesk", system-ui, sans-serif',
  texto: 'var(--fuente-texto), Inter, system-ui, sans-serif',
  numeros: 'var(--fuente-numeros), "JetBrains Mono", ui-monospace, monospace',
} as const
