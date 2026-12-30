'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Box from '@mui/material/Box'
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded'
import { colores } from '@/theme/tokens'

export const INTERVALO_ANIMACION_MS = 600

/**
 * Imagen de un ejercicio. Con 2 imágenes las alterna cada 600 ms como un GIF: siempre, o solo al pasar el mouse
 * (y con foco de teclado). Sin imagen, un placeholder con ícono.
 */
export function ImagenEjercicio({ imagenes, nombre, tamano, alto, animar = 'no', redondeo = 1.5 }: {
  imagenes: readonly string[]
  nombre: string
  /** Lado en px (cuadrada) o, sin `alto`, ancho completo con proporción 4:3. */
  tamano?: number
  alto?: number
  animar?: 'siempre' | 'hover' | 'no'
  redondeo?: number
}) {
  const [hover, setHover] = useState(false)
  const [indice, setIndice] = useState(0)
  const activa = imagenes.length > 1 && (animar === 'siempre' || (animar === 'hover' && hover))

  useEffect(() => {
    if (!activa) {
      setIndice(0)
      return
    }
    const t = setInterval(() => setIndice((i) => (i + 1) % 2), INTERVALO_ANIMACION_MS)
    return () => clearInterval(t)
  }, [activa])

  const dimensiones = tamano ? { width: tamano, height: alto ?? tamano } : { width: '100%', aspectRatio: '4 / 3' }

  return (
    <Box
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      data-indice={indice}
      sx={{
        ...dimensiones,
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: redondeo,
        bgcolor: colores.superficie,
        border: `1px solid ${colores.borde}`,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {imagenes.length === 0 ? (
        <FitnessCenterRounded sx={{ color: 'text.disabled', fontSize: tamano ? Math.max(18, tamano * 0.45) : 40 }} titleAccess={`${nombre}: sin imagen`} />
      ) : (
        imagenes.slice(0, 2).map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? nombre : ''}
            aria-hidden={i !== 0}
            fill
            unoptimized
            sizes={tamano ? `${tamano}px` : '(max-width: 900px) 100vw, 320px'}
            style={{ objectFit: 'cover', opacity: i === indice ? 1 : 0, transition: 'opacity 120ms linear' }}
          />
        ))
      )}
    </Box>
  )
}
