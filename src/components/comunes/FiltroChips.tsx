'use client'

import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export interface OpcionChip<T extends string> {
  valor: T
  etiqueta: string
}

/** Grupo de filtros como chips (selección única). */
export function FiltroChips<T extends string>({ etiqueta, opciones, valor, alCambiar }: {
  etiqueta: string
  opciones: OpcionChip<T>[]
  valor: T
  alCambiar: (v: T) => void
}) {
  return (
    <Stack direction="row" spacing={2} alignItems="center" role="group" aria-label={etiqueta} useFlexGap flexWrap="wrap">
      <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{etiqueta}</Typography>
      {opciones.map((o) => {
        const activo = o.valor === valor
        return (
          <Chip
            key={o.valor}
            label={o.etiqueta}
            onClick={() => alCambiar(o.valor)}
            color={activo ? 'primary' : 'default'}
            variant={activo ? 'filled' : 'outlined'}
            aria-pressed={activo}
            sx={{ minHeight: 32 }}
          />
        )
      })}
    </Stack>
  )
}
