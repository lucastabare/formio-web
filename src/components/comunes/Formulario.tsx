import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/** Card de formulario: 100% del ancho del contenido, con los campos en columnas (3 ≥1200, 2 ≥900, 1 en mobile). */
export function TarjetaFormulario({ titulo, descripcion, children }: { titulo?: string; descripcion?: string; children: ReactNode }) {
  return (
    <Card sx={{ width: '100%' }}>
      <CardContent sx={{ p: { xs: 4, md: 6 } }}>
        {titulo ? (
          <Box sx={{ mb: 5 }}>
            <Typography variant="h5" component="h2">
              {titulo}
            </Typography>
            {descripcion ? <Typography sx={{ color: 'text.secondary', mt: 1, fontSize: '0.875rem' }}>{descripcion}</Typography> : null}
          </Box>
        ) : null}
        {children}
      </CardContent>
    </Card>
  )
}

export function CamposEnColumnas({ children, columnas = 3 }: { children: ReactNode; columnas?: 2 | 3 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', lg: `repeat(${columnas}, minmax(0, 1fr))` },
      }}
    >
      {children}
    </Box>
  )
}

/** Ocupa todo el ancho de la grilla de campos. */
export function CampoAncho({ children }: { children: ReactNode }) {
  return <Box sx={{ gridColumn: '1 / -1' }}>{children}</Box>
}

/** Acciones abajo a la derecha: Cancelar (secundario) y Guardar (principal con degradado). */
export function AccionesFormulario({
  alCancelar,
  textoGuardar = 'Guardar',
  guardando,
  deshabilitado,
  extra,
}: {
  alCancelar?: () => void
  textoGuardar?: string
  guardando?: boolean
  deshabilitado?: boolean
  extra?: ReactNode
}) {
  return (
    <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={3} justifyContent="flex-end" alignItems={{ sm: 'center' }} sx={{ mt: 6 }}>
      {extra ? <Box sx={{ flex: 1 }}>{extra}</Box> : null}
      {alCancelar ? (
        <Button color="inherit" variant="outlined" onClick={alCancelar} disabled={guardando}>
          Cancelar
        </Button>
      ) : null}
      <Button type="submit" variant="principal" disabled={guardando || deshabilitado}>
        {guardando ? 'Guardando…' : textoGuardar}
      </Button>
    </Stack>
  )
}
