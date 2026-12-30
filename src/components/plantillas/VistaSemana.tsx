import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import EventBusyRounded from '@mui/icons-material/EventBusyRounded'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { ImagenEjercicio } from '@/components/ejercicios/ImagenEjercicio'
import { etiquetaDia } from '@/lib/formato'
import type { EjercicioArbol, RutinaArbol, SemanaArbol } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

/** "3 × 10–12" · "3 × 45 s" · "20 min", como la ve el alumno en la app. */
export function prescripcion(e: Pick<EjercicioArbol, 'series' | 'repsMin' | 'repsMax' | 'duracionMin' | 'duracionSeg'>): string {
  if (e.duracionMin) return `${e.duracionMin} min`
  if (e.duracionSeg) return `${e.series} × ${e.duracionSeg} s`
  const reps = e.repsMin && e.repsMax && e.repsMin !== e.repsMax ? `${e.repsMin}–${e.repsMax}` : `${e.repsMin ?? e.repsMax ?? '—'}`
  return `${e.series} × ${reps}`
}

export function TarjetaRutina({ rutina }: { rutina: RutinaArbol }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 4, '&:last-child': { pb: 4 } }}>
        <Stack direction="row" spacing={3} alignItems="center" sx={{ mb: 3 }}>
          <Typography sx={{ fontFamily: 'var(--fuente-titulos)', fontWeight: 700, fontSize: '1.75rem', color: pilares.entrenamiento, lineHeight: 1 }}>
            {rutina.letra}
          </Typography>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600 }} noWrap title={rutina.nombre}>
              {rutina.nombre}
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{rutina.diaSugerido ? etiquetaDia(rutina.diaSugerido) : 'Cualquier día de gym'}</Typography>
          </Box>
        </Stack>
        <Stack component="ol" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {rutina.ejercicios.map((e) => (
            <Stack component="li" key={e.id || `${e.ejercicioId}-${e.nombre}`} direction="row" spacing={3} alignItems="center">
              <ImagenEjercicio imagenes={e.imagenes} nombre={e.nombre} tamano={40} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: '0.875rem' }} noWrap title={e.nombre}>
                  {e.nombre}
                </Typography>
                <Typography variant="numero" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  {prescripcion(e)} · {e.descansoSeg} s descanso
                </Typography>
                {e.indicacion ? (
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontStyle: 'italic' }} noWrap title={e.indicacion}>
                    {e.indicacion}
                  </Typography>
                ) : null}
              </Box>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  )
}

export function VistaSemana({ semana }: { semana: SemanaArbol | undefined }) {
  if (!semana || semana.rutinas.length === 0) return <EstadoVacio icono={<EventBusyRounded />} texto="Esta semana no tiene rutinas." />
  return (
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' } }}>
      {semana.rutinas.map((r) => (
        <Box key={r.id || r.letra} sx={{ borderTop: `2px solid ${colores.rojoProfundo}`, borderRadius: 2 }}>
          <TarjetaRutina rutina={r} />
        </Box>
      ))}
    </Box>
  )
}
