'use client'

import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import type { EjercicioResumen } from '@/lib/tipos'
import { colores } from '@/theme/tokens'
import { ChipOrigen } from './ChipOrigen'
import { ImagenEjercicio } from './ImagenEjercicio'

/** Card con la imagen (alterna las 2 al pasar el mouse), nombre, músculo y origen. Con `seleccionado`, es un toggle. */
export function TarjetaEjercicio({ ejercicio, alElegir, seleccionado }: { ejercicio: EjercicioResumen; alElegir: () => void; seleccionado?: boolean }) {
  const toggle = seleccionado !== undefined
  return (
    <Card
      sx={{
        height: '100%',
        borderColor: seleccionado ? colores.rojoHighlight : undefined,
        outline: seleccionado ? `1px solid ${colores.rojoHighlight}` : undefined,
        transition: 'border-color 120ms',
        '&:hover': { borderColor: colores.textoDeshabilitado },
      }}
    >
      <ButtonBase
        onClick={alElegir}
        aria-pressed={toggle ? seleccionado : undefined}
        aria-label={toggle ? `${seleccionado ? 'Quitar' : 'Elegir'} ${ejercicio.nombre}` : `Ver ${ejercicio.nombre}`}
        sx={{ display: 'block', width: '100%', height: '100%', textAlign: 'left' }}
      >
        <Box sx={{ position: 'relative' }}>
          <ImagenEjercicio imagenes={ejercicio.imagenes} nombre={ejercicio.nombre} animar="hover" redondeo={0} />
          {seleccionado ? (
            <CheckCircleRounded sx={{ position: 'absolute', top: 8, right: 8, color: colores.rojoHighlight, bgcolor: colores.fondo, borderRadius: '50%' }} aria-hidden />
          ) : null}
        </Box>
        <Stack spacing={1} sx={{ p: 3 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.3, minHeight: '2.6em', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={ejercicio.nombre}>
            {ejercicio.nombre}
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', minWidth: 0 }} noWrap>
              {ejercicio.grupoMuscular ?? 'Sin músculo'}
            </Typography>
            <ChipOrigen origen={ejercicio.origen} />
          </Stack>
        </Stack>
      </ButtonBase>
    </Card>
  )
}

export function GrillaEjercicios({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>{children}</Box>
}
