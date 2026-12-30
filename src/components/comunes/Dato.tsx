import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** Etiqueta + valor (los números en JetBrains Mono). */
export function Dato({ etiqueta, valor, numerico, detalle }: { etiqueta: string; valor: ReactNode; numerico?: boolean; detalle?: ReactNode }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 0.5 }}>{etiqueta}</Typography>
      <Typography variant={numerico ? 'numero' : 'body1'} component="p" sx={{ fontSize: numerico ? '1.125rem' : '0.9375rem', fontWeight: numerico ? 700 : 500, overflowWrap: 'anywhere' }}>
        {valor}
      </Typography>
      {detalle ? <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{detalle}</Typography> : null}
    </Box>
  )
}

export function GrillaDatos({ children, min = 160 }: { children: ReactNode; min?: number }) {
  return <Box sx={{ display: 'grid', gap: 5, gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }}>{children}</Box>
}
