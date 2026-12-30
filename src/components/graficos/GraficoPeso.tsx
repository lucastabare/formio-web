'use client'

import { LineChart } from '@mui/x-charts/LineChart'
import { ChartsReferenceLine } from '@mui/x-charts/ChartsReferenceLine'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ShowChartRounded from '@mui/icons-material/ShowChartRounded'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { dayjs } from '@/lib/fechas'
import { kg } from '@/lib/formato'
import type { ProgresoPeso } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'
import { lleva, pasoEtiquetas } from './ejes'

/** Peso diario (puntos, sin curvas), media móvil de 7 días (con 3+ pesajes), línea del objetivo y marca del inicial. */
export function GraficoPeso({ progreso, alto = 320 }: { progreso: ProgresoPeso; alto?: number }) {
  const serie = progreso.serie
  const pesajes = serie.filter((p) => p.pesoKg !== null).length
  if (pesajes === 0) return <EstadoVacio icono={<ShowChartRounded />} texto="Todavía no hay pesajes en este período." />

  const fechas = serie.map((p) => p.fecha)
  const paso = pasoEtiquetas(fechas.length)
  const valores = serie.flatMap((p) => [p.pesoKg, p.mediaMovil7]).filter((v): v is number => v !== null)
  if (progreso.pesoObjetivoKg) valores.push(progreso.pesoObjetivoKg)
  if (progreso.pesoInicialKg) valores.push(progreso.pesoInicialKg)
  const min = Math.floor(Math.min(...valores) - 1)
  const max = Math.ceil(Math.max(...valores) + 1)

  return (
    <Box>
      <LineChart
        height={alto}
        margin={{ top: 16, right: 24, bottom: 32, left: 48 }}
        xAxis={[
          {
            data: fechas,
            scaleType: 'point',
            valueFormatter: (v: string) => dayjs(v, 'YYYY-MM-DD').format('DD/MM'),
            tickInterval: (_v: string, i: number) => lleva(i, paso),
            tickLabelInterval: (_v: string, i: number) => lleva(i, paso),
          },
        ]}
        yAxis={[{ min, max, valueFormatter: (v: number) => `${v}` }]}
        series={[
          {
            id: 'peso',
            label: 'Peso',
            data: serie.map((p) => p.pesoKg),
            color: pilares.peso,
            curve: 'linear',
            connectNulls: true,
            showMark: true,
            valueFormatter: (v) => (v === null ? '' : kg(v)),
          },
          ...(pesajes >= 3
            ? [
                {
                  id: 'media',
                  label: 'Media móvil 7 días',
                  data: serie.map((p) => p.mediaMovil7),
                  color: colores.rojoHighlight,
                  curve: 'linear' as const,
                  connectNulls: true,
                  showMark: false,
                  valueFormatter: (v: number | null) => (v === null ? '' : kg(v)),
                },
              ]
            : []),
        ]}
        slotProps={{ legend: { hidden: true } }}
        grid={{ horizontal: true }}
        sx={{ '& .MuiChartsGrid-line': { stroke: colores.borde }, '& .MuiChartsAxis-line, & .MuiChartsAxis-tick': { stroke: colores.borde } }}
      >
        {progreso.pesoObjetivoKg ? (
          <ChartsReferenceLine
            y={progreso.pesoObjetivoKg}
            label={`Objetivo ${kg(progreso.pesoObjetivoKg)}`}
            labelAlign="end"
            lineStyle={{ stroke: colores.rojo, strokeDasharray: '6 4' }}
            labelStyle={{ fill: colores.rojoHighlight, fontSize: 12 }}
          />
        ) : null}
        {progreso.pesoInicialKg ? (
          <ChartsReferenceLine
            y={progreso.pesoInicialKg}
            label={`Inicial ${kg(progreso.pesoInicialKg)}`}
            labelAlign="start"
            lineStyle={{ stroke: colores.textoDeshabilitado, strokeDasharray: '2 4' }}
            labelStyle={{ fill: colores.textoSecundario, fontSize: 12 }}
          />
        ) : null}
      </LineChart>
      <Stack direction="row" spacing={5} useFlexGap flexWrap="wrap" sx={{ mt: 2 }} aria-label="Referencias del gráfico">
        <Referencia color={pilares.peso} texto="Peso diario" />
        {pesajes >= 3 ? <Referencia color={colores.rojoHighlight} texto="Media móvil 7 días" /> : null}
        {progreso.pesoObjetivoKg ? <Referencia color={colores.rojo} texto="Objetivo" punteada /> : null}
      </Stack>
      {pesajes < 3 ? (
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mt: 2 }}>Cargá algunos días más para ver la tendencia.</Typography>
      ) : null}
    </Box>
  )
}

function Referencia({ color, texto, punteada }: { color: string; texto: string; punteada?: boolean }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box sx={{ width: 20, height: 0, borderTop: `2px ${punteada ? 'dashed' : 'solid'} ${color}` }} />
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{texto}</Typography>
    </Stack>
  )
}
