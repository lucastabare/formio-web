'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import StraightenRounded from '@mui/icons-material/StraightenRounded'
import { Dato, GrillaDatos } from '@/components/comunes/Dato'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { GraficoPeso } from '@/components/graficos/GraficoPeso'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import { hoyIso, sumarDias } from '@/lib/fechas'
import { fecha, kg, numero, porcentaje } from '@/lib/formato'
import type { Medicion, ProgresoPeso } from '@/lib/tipos'
import { colores, degradadoPrincipal } from '@/theme/tokens'

type Rango = '1m' | '3m' | 'todo'
const DIAS: Record<Rango, number | null> = { '1m': 30, '3m': 90, todo: null }

export function TabProgreso({ alumnoId }: { alumnoId: string }) {
  const [rango, setRango] = useState<Rango>('3m')
  const dias = DIAS[rango]
  const progreso = useCarga(
    () => api.get<ProgresoPeso>(`/alumnos/${alumnoId}/pesos/progreso`, { desde: dias ? sumarDias(hoyIso(), -dias + 1) : undefined }),
    [alumnoId, rango],
  )
  const mediciones = useCarga(() => api.get<Medicion[]>(`/alumnos/${alumnoId}/mediciones`), [alumnoId])
  const p = progreso.datos

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ mb: 4 }}>
            <Typography variant="h5" component="h2">
              Peso
            </Typography>
            <ToggleButtonGroup exclusive size="small" value={rango} onChange={(_, v: Rango | null) => v && setRango(v)} aria-label="Período">
              <ToggleButton value="1m" sx={{ minWidth: 56 }}>
                1M
              </ToggleButton>
              <ToggleButton value="3m" sx={{ minWidth: 56 }}>
                3M
              </ToggleButton>
              <ToggleButton value="todo" sx={{ minWidth: 56 }}>
                Todo
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          {progreso.error ? (
            <ErrorCarga mensaje={progreso.error} alReintentar={progreso.recargar} />
          ) : !p || progreso.cargando ? (
            <Skeleton variant="rounded" height={320} />
          ) : (
            <Stack spacing={5}>
              <GrillaDatos>
                <Dato etiqueta="Inicial" numerico valor={kg(p.pesoInicialKg)} detalle={p.fechaPesoInicial ? fecha(p.fechaPesoInicial) : undefined} />
                <Dato etiqueta="Actual" numerico valor={kg(p.pesoActualKg)} />
                <Dato etiqueta="Objetivo" numerico valor={kg(p.pesoObjetivoKg)} />
                <Dato etiqueta="Bajó" numerico valor={kg(p.kgBajados)} />
                <Dato etiqueta="Ritmo" numerico valor={p.ritmoSemanalKg === null ? '—' : `${numero(p.ritmoSemanalKg, 2)} kg/sem`} />
                <Dato etiqueta="Fecha estimada" valor={p.fechaEstimadaObjetivo ? fecha(p.fechaEstimadaObjetivo) : '—'} />
              </GrillaDatos>
              {p.progresoObjetivoPct !== null ? (
                <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>Progreso al objetivo</Typography>
                    <Typography variant="numero" sx={{ fontSize: '0.8125rem' }}>
                      {porcentaje(p.progresoObjetivoPct)}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.max(0, Math.min(100, p.progresoObjetivoPct))}
                    aria-label="Progreso al objetivo"
                    sx={{ height: 8, borderRadius: 4, bgcolor: colores.superficie, '& .MuiLinearProgress-bar': { background: degradadoPrincipal } }}
                  />
                </Box>
              ) : null}
              <GraficoPeso progreso={p} />
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
            Mediciones
          </Typography>
          {mediciones.error ? (
            <ErrorCarga mensaje={mediciones.error} alReintentar={mediciones.recargar} />
          ) : mediciones.cargando ? (
            <Skeleton variant="rounded" height={160} />
          ) : !mediciones.datos || mediciones.datos.length === 0 ? (
            <EstadoVacio icono={<StraightenRounded />} texto="Todavía no cargó mediciones." />
          ) : (
            <TableContainer>
              <Table size="small" aria-label="Mediciones">
                <TableHead>
                  <TableRow>
                    {['Fecha', 'Cintura', 'Cuello', 'Cadera', 'Pecho', 'Brazo', 'Muslo', '% grasa'].map((t) => (
                      <TableCell key={t} align={t === 'Fecha' ? 'left' : 'right'}>
                        {t}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...mediciones.datos]
                    .sort((a, b) => b.fecha.localeCompare(a.fecha))
                    .map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>{fecha(m.fecha)}</TableCell>
                        {[m.cinturaCm, m.cuelloCm, m.caderaCm, m.pechoCm, m.brazoCm, m.musloCm].map((v, i) => (
                          <TableCell key={i} align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>
                            {v === null ? '—' : numero(v, 1)}
                          </TableCell>
                        ))}
                        <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>
                          {porcentaje(m.porcentajeGrasa, 1)}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 3 }}>Medidas en centímetros. El % de grasa es estimado (método US Navy).</Typography>
        </CardContent>
      </Card>
    </Stack>
  )
}
