'use client'

import { useState } from 'react'
import Link from 'next/link'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import EmojiEventsRounded from '@mui/icons-material/EmojiEventsRounded'
import FlagRounded from '@mui/icons-material/FlagRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import MonitorWeightRounded from '@mui/icons-material/MonitorWeightRounded'
import TaskAltRounded from '@mui/icons-material/TaskAltRounded'
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded'
import { Kpi } from '@/components/comunes/Kpi'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { Encabezado } from '@/components/layout/Encabezado'
import { SelectorProfe } from '@/components/usuarios/SelectorProfe'
import { useCarga } from '@/hooks/useCarga'
import { useUsuario } from '@/redux'
import { api } from '@/lib/cliente'
import { fecha, nombreCompleto, numero, porcentaje } from '@/lib/formato'
import { esAdmin } from '@/lib/roles'
import type { DashboardSeguimiento, PersonaRef } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

export interface Atencion {
  alumno: PersonaRef
  motivos: { id: string; texto: string; color: string }[]
}

/** Junta por alumno los motivos de "Necesitan atención": sin entrenar ≥ 3 días, plan terminado y sin pesaje hoy. */
export function necesitanAtencion(d: DashboardSeguimiento): Atencion[] {
  const porId = new Map<string, Atencion>()
  const agregar = (alumno: PersonaRef, motivo: Atencion['motivos'][number]) => {
    const item = porId.get(alumno.id) ?? { alumno, motivos: [] }
    item.motivos.push(motivo)
    porId.set(alumno.id, item)
  }
  d.sinEntrenar.forEach((s) =>
    agregar(s.alumno, {
      id: 'entrenar',
      texto: s.ultimaSesion ? `${s.diasSinEntrenar} días sin entrenar` : 'Nunca entrenó',
      color: pilares.entrenamiento,
    }),
  )
  d.planesTerminados.forEach((p) => agregar(p.alumno, { id: 'plan', texto: 'Plan terminado', color: colores.advertencia }))
  d.sinPesajeHoy.forEach((a) => agregar(a, { id: 'peso', texto: 'Sin pesaje hoy', color: pilares.peso }))
  return [...porId.values()].sort((a, b) => b.motivos.length - a.motivos.length || nombreCompleto(a.alumno).localeCompare(nombreCompleto(b.alumno)))
}

export function PanelDashboard() {
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const [profeId, setProfeId] = useState('')
  const { datos, cargando, error, recargar } = useCarga(
    () => api.get<DashboardSeguimiento>('/seguimiento/dashboard', { profeId: profeId || undefined }),
    [profeId],
  )

  const atencion = datos ? necesitanAtencion(datos) : []

  return (
    <Stack spacing={6}>
      <Encabezado titulo="Dashboard" />
      {admin ? (
        <Stack direction="row" justifyContent="flex-end">
          <SelectorProfe label="Profe" valor={profeId} alCambiar={setProfeId} conTodos size="small" sx={{ minWidth: 240 }} />
        </Stack>
      ) : null}

      {error ? (
        <Card>
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        </Card>
      ) : (
        <>
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' } }}>
            <Kpi cargando={cargando} etiqueta="Alumnos activos" icono={<GroupsRounded />} valor={numero(datos?.alumnosActivos)} />
            <Kpi
              cargando={cargando}
              etiqueta="Adherencia 7 días"
              icono={<TrendingUpRounded />}
              color={pilares.entrenamiento}
              valor={datos?.adherencia7d.pct === null ? '—' : porcentaje(datos?.adherencia7d.pct)}
              detalle={datos ? `${datos.adherencia7d.hechas} de ${datos.adherencia7d.planificadas} sesiones planificadas` : undefined}
            />
            <Kpi
              cargando={cargando}
              etiqueta="Sin pesaje hoy"
              icono={<MonitorWeightRounded />}
              color={pilares.peso}
              valor={numero(datos?.sinPesajeHoy.length)}
            />
            <Kpi
              cargando={cargando}
              etiqueta="Planes terminados"
              icono={<FlagRounded />}
              color={colores.advertencia}
              valor={numero(datos?.planesTerminados.length)}
              detalle="Repiten la última semana"
            />
          </Box>

          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' }, alignItems: 'start' }}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
                  Necesitan atención
                </Typography>
                {cargando ? (
                  <Stack spacing={2}>
                    {[0, 1, 2].map((i) => (
                      <Skeleton key={i} height={56} />
                    ))}
                  </Stack>
                ) : atencion.length === 0 ? (
                  <EstadoVacio icono={<TaskAltRounded />} texto="Todo en orden: nadie necesita atención hoy." />
                ) : (
                  <List disablePadding sx={{ display: 'grid', gap: 1 }}>
                    {atencion.map((a) => (
                      <ListItemButton
                        key={a.alumno.id}
                        component={Link}
                        href={`/alumnos/${a.alumno.id}`}
                        sx={{ borderRadius: 1.5, minHeight: 56, gap: 3, flexWrap: 'wrap', border: `1px solid ${colores.borde}` }}
                      >
                        <Typography sx={{ fontWeight: 600, flex: '1 1 160px' }}>{nombreCompleto(a.alumno)}</Typography>
                        <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap">
                          {a.motivos.map((m) => (
                            <Chip key={m.id} size="small" label={m.texto} variant="outlined" sx={{ borderColor: m.color, color: m.color }} />
                          ))}
                        </Stack>
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>

            <Stack spacing={3}>
              <Card>
                <CardContent>
                  <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
                    Últimos logros
                  </Typography>
                  {cargando ? (
                    <Skeleton height={120} />
                  ) : !datos || datos.ultimosLogros.length === 0 ? (
                    <EstadoVacio icono={<EmojiEventsRounded />} texto="Todavía no hay logros." />
                  ) : (
                    <Stack component="ul" spacing={3} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                      {datos.ultimosLogros.map((l, i) => (
                        <Stack component="li" key={`${l.alumno.id}-${i}`} direction="row" spacing={3} alignItems="center">
                          <EmojiEventsRounded sx={{ color: colores.advertencia }} aria-hidden />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                              <Link href={`/alumnos/${l.alumno.id}`} style={{ color: 'inherit' }}>
                                {nombreCompleto(l.alumno)}
                              </Link>
                            </Typography>
                            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{l.titulo}</Typography>
                          </Box>
                          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>{fecha(l.fecha)}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
                    Adherencia por alumno
                  </Typography>
                  {cargando ? (
                    <Skeleton height={120} />
                  ) : !datos || datos.porAlumno.length === 0 ? (
                    <EstadoVacio texto="Sin alumnos con plan esta semana." />
                  ) : (
                    <Stack spacing={3}>
                      {[...datos.porAlumno]
                        .sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101))
                        .map((a) => (
                          <Box key={a.alumno.id}>
                            <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ mb: 1 }}>
                              <Typography sx={{ fontSize: '0.875rem' }} noWrap>
                                {nombreCompleto(a.alumno)}
                              </Typography>
                              <Typography variant="numero" sx={{ fontSize: '0.8125rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                                {a.hechas}/{a.planificadas} · {a.pct === null ? '—' : porcentaje(a.pct)}
                              </Typography>
                            </Stack>
                            <LinearProgress
                              variant="determinate"
                              value={a.pct ?? 0}
                              aria-label={`Adherencia de ${nombreCompleto(a.alumno)}`}
                              sx={{ height: 6, borderRadius: 3, bgcolor: colores.superficie, '& .MuiLinearProgress-bar': { bgcolor: pilares.entrenamiento } }}
                            />
                          </Box>
                        ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Stack>
          </Box>
          {datos && datos.planesTerminados.length > 0 ? (
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
              Planes terminados: {datos.planesTerminados.map((p) => `${nombreCompleto(p.alumno)} (${p.plan.nombre}, desde ${fecha(p.plan.fechaInicio)})`).join(' · ')}
            </Typography>
          ) : null}
        </>
      )}
    </Stack>
  )
}
