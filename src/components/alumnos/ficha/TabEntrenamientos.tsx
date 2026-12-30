'use client'

import { useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import DirectionsWalkRounded from '@mui/icons-material/DirectionsWalkRounded'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import { diaCorto, kcal, kg, numero } from '@/lib/formato'
import type { HistorialCinta, Serie, SesionDetalle, SesionResumen } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

const ESTADO: Record<string, { texto: string; color: 'success' | 'warning' | 'default' }> = {
  completada: { texto: 'Completada', color: 'success' },
  enCurso: { texto: 'En curso', color: 'warning' },
  cancelada: { texto: 'Cancelada', color: 'default' },
}

/** Agrupa las series de una sesión por ejercicio, en el orden en que se hicieron. */
export function seriesPorEjercicio(series: Serie[]): { clave: string; nombre: string; series: Serie[] }[] {
  const grupos = new Map<string, { clave: string; nombre: string; series: Serie[] }>()
  series.forEach((s) => {
    const g = grupos.get(s.clave) ?? { clave: s.clave, nombre: s.nombre, series: [] }
    g.series.push(s)
    grupos.set(s.clave, g)
  })
  return [...grupos.values()].map((g) => ({ ...g, series: [...g.series].sort((a, b) => a.numeroSerie - b.numeroSerie) }))
}

const textoSerie = (s: Serie) =>
  s.duracionSeg !== null && s.duracionSeg !== undefined
    ? `${s.duracionSeg} s`
    : `${s.pesoKg !== null ? kg(s.pesoKg) : 'Sin peso'} × ${s.reps ?? '—'}`

function DetalleSesion({ alumnoId, sesionId }: { alumnoId: string; sesionId: string }) {
  const { datos, cargando, error, recargar } = useCarga(() => api.get<SesionDetalle>(`/alumnos/${alumnoId}/entrenamientos/${sesionId}`), [alumnoId, sesionId])
  if (error) return <ErrorCarga mensaje={error} alReintentar={recargar} />
  if (cargando || !datos) return <Skeleton variant="rounded" height={80} />
  const grupos = seriesPorEjercicio(datos.series)
  if (grupos.length === 0) return <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>No registró series en esta sesión.</Typography>
  return (
    <Stack spacing={3}>
      {grupos.map((g) => (
        <Box key={g.clave}>
          <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', mb: 1 }}>{g.nombre}</Typography>
          <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap">
            {g.series.map((s) => (
              <Chip key={s.id} size="small" variant="outlined" label={`${s.numeroSerie}. ${textoSerie(s)}`} sx={{ fontFamily: 'var(--fuente-numeros)' }} />
            ))}
          </Stack>
        </Box>
      ))}
      {datos.nota ? <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>Nota: {datos.nota}</Typography> : null}
    </Stack>
  )
}

export function TabEntrenamientos({ alumnoId }: { alumnoId: string }) {
  const [abierta, setAbierta] = useState<string | null>(null)
  const sesiones = useCarga(() => api.get<SesionResumen[]>(`/alumnos/${alumnoId}/entrenamientos`), [alumnoId])
  const cinta = useCarga(() => api.get<HistorialCinta>(`/alumnos/${alumnoId}/cinta/historial`), [alumnoId])
  const lista = [...(sesiones.datos ?? [])].sort((a, b) => b.fechaHoraInicio.localeCompare(a.fechaHoraInicio))

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
            Sesiones de gym
          </Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 4 }}>Últimos 90 días. Tocá una sesión para ver sus series.</Typography>
          {sesiones.error ? (
            <ErrorCarga mensaje={sesiones.error} alReintentar={sesiones.recargar} />
          ) : sesiones.cargando ? (
            <Stack spacing={2}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} variant="rounded" height={56} />
              ))}
            </Stack>
          ) : lista.length === 0 ? (
            <EstadoVacio icono={<FitnessCenterRounded />} texto="No entrenó en los últimos 90 días." />
          ) : (
            <Box>
              {lista.map((s) => {
                const estado = ESTADO[s.estado] ?? ESTADO.completada
                return (
                  <Accordion
                    key={s.id}
                    disableGutters
                    expanded={abierta === s.id}
                    onChange={(_, abrir) => setAbierta(abrir ? s.id : null)}
                    sx={{ bgcolor: 'transparent', '&::before': { display: 'none' }, border: `1px solid ${colores.borde}`, mb: 2, borderRadius: '8px !important' }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreRounded />} sx={{ minHeight: 56 }}>
                      <Stack direction="row" spacing={3} alignItems="center" useFlexGap flexWrap="wrap" sx={{ width: '100%', pr: 2 }}>
                        <Typography sx={{ fontWeight: 600, minWidth: 96, textTransform: 'capitalize' }}>{diaCorto(s.fecha)}</Typography>
                        <Chip size="small" label={`Rutina ${s.codigoRutina}`} sx={{ bgcolor: colores.rojoIndicador, color: pilares.entrenamiento, fontWeight: 600 }} />
                        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>Semana {s.semana}</Typography>
                        <Box sx={{ flex: 1 }} />
                        <Typography variant="numero" sx={{ fontSize: '0.8125rem' }}>
                          {s.cantidadSeries} series · {numero(s.volumenKg)} kg
                        </Typography>
                        <Chip size="small" variant="outlined" color={estado.color} label={estado.texto} />
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails>{abierta === s.id ? <DetalleSesion alumnoId={alumnoId} sesionId={s.id} /> : null}</AccordionDetails>
                  </Accordion>
                )
              })}
            </Box>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
            Cinta
          </Typography>
          {cinta.error ? (
            <ErrorCarga mensaje={cinta.error} alReintentar={cinta.recargar} />
          ) : cinta.cargando ? (
            <Skeleton variant="rounded" height={120} />
          ) : !cinta.datos || cinta.datos.sesiones.length === 0 ? (
            <EstadoVacio icono={<DirectionsWalkRounded />} texto="No hay sesiones de cinta en este período." />
          ) : (
            <>
              <Typography variant="numero" sx={{ fontSize: '0.8125rem', color: 'text.secondary', display: 'block', mb: 3 }}>
                Total: {numero(cinta.datos.totalMinutos)} min · {kcal(cinta.datos.totalKcal)}
              </Typography>
              <TableContainer>
                <Table size="small" aria-label="Sesiones de cinta">
                  <TableHead>
                    <TableRow>
                      <TableCell>Fecha</TableCell>
                      <TableCell align="right">Minutos</TableCell>
                      <TableCell align="right">Velocidad</TableCell>
                      <TableCell align="right">Inclinación</TableCell>
                      <TableCell align="right">Kcal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[...cinta.datos.sesiones]
                      .sort((a, b) => b.fecha.localeCompare(a.fecha))
                      .map((s) => (
                        <TableRow key={s.id}>
                          <TableCell sx={{ textTransform: 'capitalize' }}>{diaCorto(s.fecha)}</TableCell>
                          <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{s.minutos}</TableCell>
                          <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{numero(s.velocidadKmh, 1)} km/h</TableCell>
                          <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{numero(s.inclinacionPct, 1)} %</TableCell>
                          <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{numero(s.kcalEstimadas)}</TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}
