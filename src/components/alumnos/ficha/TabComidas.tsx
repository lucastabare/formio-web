'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded'
import RestaurantRounded from '@mui/icons-material/RestaurantRounded'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import { dayjs, hoyIso, lunesDe, sumarDias } from '@/lib/fechas'
import { gramos, kcal, numero } from '@/lib/formato'
import type { Comida, DiaCalorias, HistorialCalorias, TipoComida } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

const SEMANAS = 5
const TIPOS: Record<TipoComida, string> = { desayuno: 'Desayuno', almuerzo: 'Almuerzo', merienda: 'Merienda', cena: 'Cena', colacion: 'Colación' }

/** Días del calendario: SEMANAS semanas completas (lunes a domingo) que terminan en la semana de `fin`. */
export function diasCalendario(fin: string): string[] {
  const primerLunes = sumarDias(lunesDe(fin), -7 * (SEMANAS - 1))
  return Array.from({ length: SEMANAS * 7 }, (_, i) => sumarDias(primerLunes, i))
}

/** Estado de un día respecto al objetivo: dentro (±10 %), arriba o abajo. */
export function estadoDia(d: DiaCalorias | undefined): 'sin' | 'dentro' | 'arriba' | 'abajo' {
  if (!d || d.cantidadComidas === 0) return 'sin'
  if (!d.kcalObjetivo) return 'dentro'
  const r = d.kcalConsumidas / d.kcalObjetivo
  return r > 1.1 ? 'arriba' : r < 0.9 ? 'abajo' : 'dentro'
}

const COLOR_ESTADO = { sin: colores.borde, dentro: colores.exito, arriba: colores.rojoHighlight, abajo: pilares.comidas }

function DetalleDia({ alumnoId, fecha, dia }: { alumnoId: string; fecha: string; dia?: DiaCalorias }) {
  const { datos, cargando, error, recargar } = useCarga(() => api.get<Comida[]>(`/alumnos/${alumnoId}/comidas`, { fecha }), [alumnoId, fecha])
  return (
    <Card>
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 4 }}>
          <Typography variant="h5" component="h2" sx={{ textTransform: 'capitalize' }}>
            {dayjs(fecha, 'YYYY-MM-DD').format('dddd DD/MM/YYYY')}
          </Typography>
          {dia ? (
            <Typography variant="numero" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
              {kcal(dia.kcalConsumidas)} de {kcal(dia.kcalObjetivo)} · proteína {gramos(dia.proteinaG)} de {gramos(dia.proteinaObjetivoG)}
            </Typography>
          ) : null}
        </Stack>
        {error ? (
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        ) : cargando ? (
          <Skeleton variant="rounded" height={120} />
        ) : !datos || datos.length === 0 ? (
          <EstadoVacio icono={<RestaurantRounded />} texto="No cargó comidas este día." />
        ) : (
          <Stack spacing={3}>
            {datos.map((c) => (
              <Box key={c.id} sx={{ border: `1px solid ${colores.borde}`, borderRadius: 2, p: 4 }}>
                <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                    {TIPOS[c.tipo] ?? c.tipo}
                    {c.hora ? <Typography component="span" sx={{ color: 'text.secondary', fontSize: '0.8125rem', ml: 2 }}>{c.hora.slice(0, 5)}</Typography> : null}
                  </Typography>
                  <Typography variant="numero" sx={{ fontSize: '0.875rem', color: pilares.comidas, whiteSpace: 'nowrap' }}>
                    {kcal(c.kcalTotal)}
                  </Typography>
                </Stack>
                <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                  {c.items.map((i) => (
                    <Stack component="li" key={i.id} direction="row" justifyContent="space-between" spacing={3}>
                      <Typography sx={{ fontSize: '0.875rem', minWidth: 0 }}>
                        {i.descripcion} <Typography component="span" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>({gramos(i.gramos)})</Typography>
                      </Typography>
                      <Typography variant="numero" sx={{ fontSize: '0.8125rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {numero(i.kcal)} kcal · P {numero(i.proteinaG)} · C {numero(i.carbohidratosG)} · G {numero(i.grasaG)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
                {c.nota ? <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mt: 2 }}>{c.nota}</Typography> : null}
              </Box>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  )
}

export function TabComidas({ alumnoId }: { alumnoId: string }) {
  const hoy = hoyIso()
  const [fin, setFin] = useState(hoy)
  const [elegido, setElegido] = useState(hoy)
  const dias = diasCalendario(fin)
  const hasta = dias[dias.length - 1] > hoy ? hoy : dias[dias.length - 1]
  const historial = useCarga(() => api.get<HistorialCalorias>(`/alumnos/${alumnoId}/comidas/historial`, { desde: dias[0], hasta }), [alumnoId, dias[0], hasta])
  const porFecha = new Map((historial.datos?.dias ?? []).map((d) => [d.fecha, d]))
  const enSemanaActual = lunesDe(fin) === lunesDe(hoy)

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 4 }}>
            <Typography variant="h5" component="h2">
              Calendario
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1}>
              <IconButton aria-label="Semanas anteriores" onClick={() => setFin(sumarDias(fin, -7 * SEMANAS))} sx={{ width: 44, height: 44 }}>
                <ChevronLeftRounded />
              </IconButton>
              <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', minWidth: 150, textAlign: 'center' }}>
                {dayjs(dias[0], 'YYYY-MM-DD').format('DD/MM')} – {dayjs(dias[dias.length - 1], 'YYYY-MM-DD').format('DD/MM/YYYY')}
              </Typography>
              <IconButton
                aria-label="Semanas siguientes"
                disabled={enSemanaActual}
                onClick={() => setFin(sumarDias(fin, 7 * SEMANAS) > hoy ? hoy : sumarDias(fin, 7 * SEMANAS))}
                sx={{ width: 44, height: 44 }}
              >
                <ChevronRightRounded />
              </IconButton>
            </Stack>
          </Stack>
          {historial.error ? (
            <ErrorCarga mensaje={historial.error} alReintentar={historial.recargar} />
          ) : (
            <>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 2 }} role="grid" aria-label="Kcal por día">
                {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                  <Typography key={d} role="columnheader" sx={{ fontSize: '0.75rem', color: 'text.secondary', textAlign: 'center' }}>
                    {d}
                  </Typography>
                ))}
                {dias.map((f) => {
                  const d = porFecha.get(f)
                  const futuro = f > hoy
                  const estado = estadoDia(d)
                  const seleccionado = f === elegido
                  return historial.cargando ? (
                    <Skeleton key={f} variant="rounded" sx={{ height: { xs: 56, md: 76 } }} />
                  ) : (
                    <ButtonBase
                      key={f}
                      role="gridcell"
                      disabled={futuro}
                      onClick={() => setElegido(f)}
                      aria-selected={seleccionado}
                      aria-label={`${dayjs(f, 'YYYY-MM-DD').format('DD/MM')}: ${d && d.cantidadComidas > 0 ? `${numero(d.kcalConsumidas)} kcal` : 'sin comidas'}`}
                      sx={{
                        minHeight: { xs: 56, md: 76 },
                        borderRadius: 2,
                        p: { xs: 1, md: 2 },
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        border: `1px solid ${seleccionado ? colores.rojoHighlight : colores.borde}`,
                        borderLeft: `3px solid ${COLOR_ESTADO[estado]}`,
                        bgcolor: seleccionado ? colores.superficie : 'transparent',
                        opacity: futuro ? 0.35 : 1,
                        textAlign: 'left',
                      }}
                    >
                      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{dayjs(f, 'YYYY-MM-DD').format('D')}</Typography>
                      {d && d.cantidadComidas > 0 ? (
                        <Box sx={{ minWidth: 0, width: '100%' }}>
                          <Typography variant="numero" sx={{ fontSize: { xs: '0.6875rem', md: '0.8125rem' }, fontWeight: 700, color: pilares.comidas, display: 'block' }} noWrap>
                            {numero(d.kcalConsumidas)}
                          </Typography>
                          <Typography variant="numero" sx={{ fontSize: '0.6875rem', color: 'text.secondary', display: { xs: 'none', md: 'block' } }} noWrap>
                            P {numero(d.proteinaG)} g
                          </Typography>
                        </Box>
                      ) : null}
                    </ButtonBase>
                  )
                })}
              </Box>
              <Stack direction="row" spacing={4} useFlexGap flexWrap="wrap" sx={{ mt: 3 }}>
                {(
                  [
                    ['dentro', 'Dentro del objetivo (±10 %)'],
                    ['abajo', 'Por debajo'],
                    ['arriba', 'Por arriba'],
                  ] as const
                ).map(([e, t]) => (
                  <Stack key={e} direction="row" spacing={2} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: COLOR_ESTADO[e] }} />
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{t}</Typography>
                  </Stack>
                ))}
              </Stack>
            </>
          )}
        </CardContent>
      </Card>
      <DetalleDia alumnoId={alumnoId} fecha={elegido} dia={porFecha.get(elegido)} />
    </Stack>
  )
}
