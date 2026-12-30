'use client'

import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

/** Paginación infinita: carga la página siguiente al llegar al final (y con un botón, por accesibilidad). */
export function CargarMas({ hayMas, cargando, alCargar }: { hayMas: boolean; cargando: boolean; alCargar: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const nodo = ref.current
    if (!nodo || !hayMas || typeof IntersectionObserver === 'undefined') return
    const observador = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && alCargar(), { rootMargin: '400px' })
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [hayMas, alCargar])
  if (!hayMas && !cargando) return null
  return (
    <Box ref={ref} sx={{ display: 'grid', placeItems: 'center', py: 4 }}>
      {cargando ? (
        <CircularProgress size={28} aria-label="Cargando" />
      ) : (
        <Button variant="outlined" color="inherit" onClick={alCargar}>
          Cargar más
        </Button>
      )}
    </Box>
  )
}
