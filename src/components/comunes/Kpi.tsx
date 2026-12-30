import type { ReactNode } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export function Kpi({ etiqueta, valor, detalle, icono, color, cargando }: {
  etiqueta: string
  valor: ReactNode
  detalle?: ReactNode
  icono?: ReactNode
  color?: string
  cargando?: boolean
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 5, '&:last-child': { pb: 5 } }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ color: color ?? 'text.secondary', mb: 3, '& svg': { fontSize: 20 } }}>
          {icono}
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', fontWeight: 500 }}>{etiqueta}</Typography>
        </Stack>
        {cargando ? (
          <Skeleton width="50%" height={40} />
        ) : (
          <Typography variant="numero" component="p" sx={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2 }}>
            {valor}
          </Typography>
        )}
        {detalle && !cargando ? <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mt: 1 }}>{detalle}</Typography> : null}
      </CardContent>
    </Card>
  )
}
