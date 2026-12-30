'use client'

import { useState } from 'react'
import Link from 'next/link'
import Button from '@mui/material/Button'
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
import AssignmentRounded from '@mui/icons-material/AssignmentRounded'
import EditRounded from '@mui/icons-material/EditRounded'
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { DialogoAsignar } from '@/components/plantillas/DialogoAsignar'
import { VistaSemana } from '@/components/plantillas/VistaSemana'
import { useCarga } from '@/hooks/useCarga'
import { api, ErrorApi } from '@/lib/cliente'
import { fecha, nombreCompleto } from '@/lib/formato'
import type { PlanAlumno, PlanHistorial, Usuario } from '@/lib/tipos'

/** "Semana 3 de 8" (o "Semana 3" en el plan automático, que no tiene fin). */
export const textoSemana = (p: { semanaVigente: number; cantidadSemanas: number | null }) =>
  p.cantidadSemanas ? `Semana ${p.semanaVigente} de ${p.cantidadSemanas}` : `Semana ${p.semanaVigente}`

export function TabPlan({ alumno, alCambiar }: { alumno: Usuario; alCambiar: () => void }) {
  const [asignando, setAsignando] = useState(false)
  const plan = useCarga(
    () =>
      api.get<PlanAlumno>(`/alumnos/${alumno.id}/plan`).catch((e: unknown) => {
        if (e instanceof ErrorApi && e.status === 404) return null
        throw e
      }),
    [alumno.id],
  )
  const historial = useCarga(() => api.get<PlanHistorial[]>(`/alumnos/${alumno.id}/planes`), [alumno.id])
  const p = plan.datos

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          {plan.error ? (
            <ErrorCarga mensaje={plan.error} alReintentar={plan.recargar} />
          ) : plan.cargando ? (
            <Skeleton variant="rounded" height={200} />
          ) : !p ? (
            <EstadoVacio
              icono={<AssignmentRounded />}
              texto="Todavía no tiene plan. Cuando complete su perfil en la app se genera el automático."
              accion={
                <Button variant="principal" onClick={() => setAsignando(true)} disabled={!alumno.activo}>
                  Asignar plan
                </Button>
              }
            />
          ) : (
            <Stack spacing={5}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} justifyContent="space-between" alignItems={{ md: 'flex-start' }}>
                <Stack spacing={1} sx={{ minWidth: 0 }}>
                  <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap="wrap">
                    <Typography variant="h5" component="h2">
                      {p.nombre}
                    </Typography>
                    <Chip size="small" variant="outlined" label={p.origen === 'generado' ? 'Automático' : 'Asignado'} />
                    {p.terminado ? <Chip size="small" color="warning" label="Terminado" /> : null}
                  </Stack>
                  <Typography variant="numero" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                    {textoSemana(p)} · desde {fecha(p.fechaInicio)}
                    {p.asignadoPor ? ` · asignado por ${nombreCompleto(p.asignadoPor)}` : ''}
                  </Typography>
                  {p.terminado ? (
                    <Typography sx={{ fontSize: '0.8125rem', color: 'warning.main' }}>Terminó la última semana: la repite hasta que le asignes otro plan.</Typography>
                  ) : null}
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button component={Link} href={`/alumnos/${alumno.id}/plan`} variant="outlined" color="inherit" startIcon={<EditRounded />}>
                    Editar plan del alumno
                  </Button>
                  <Button variant="principal" startIcon={<SwapHorizRounded />} onClick={() => setAsignando(true)} disabled={!alumno.activo}>
                    Asignar otro plan
                  </Button>
                </Stack>
              </Stack>
              {p.origen === 'generado' ? (
                <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
                  Es el plan automático de la app. Si lo editás, se convierte en un plan personalizado para este alumno.
                </Typography>
              ) : null}
              <VistaSemana semana={p.semanas.find((s) => s.numero === p.semanaVigente) ?? p.semanas[0]} />
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
            Historial de planes
          </Typography>
          {historial.error ? (
            <ErrorCarga mensaje={historial.error} alReintentar={historial.recargar} />
          ) : historial.cargando ? (
            <Skeleton variant="rounded" height={120} />
          ) : !historial.datos || historial.datos.length === 0 ? (
            <EstadoVacio texto="Sin planes todavía." />
          ) : (
            <TableContainer>
              <Table size="small" aria-label="Historial de planes">
                <TableHead>
                  <TableRow>
                    <TableCell>Plan</TableCell>
                    <TableCell>Desde</TableCell>
                    <TableCell>Hasta</TableCell>
                    <TableCell align="right">Semanas</TableCell>
                    <TableCell align="right">Sesiones</TableCell>
                    <TableCell>Asignado por</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {historial.datos.map((h) => (
                    <TableRow key={h.id}>
                      <TableCell>
                        {h.nombre}
                        {h.activo ? <Chip size="small" color="success" variant="outlined" label="Activo" sx={{ ml: 2 }} /> : null}
                      </TableCell>
                      <TableCell>{fecha(h.fechaInicio)}</TableCell>
                      <TableCell>{h.fechaFin ? fecha(h.fechaFin) : '—'}</TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{h.cantidadSemanas ?? '—'}</TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'var(--fuente-numeros)' }}>{h.sesionesCompletadas}</TableCell>
                      <TableCell>{h.asignadoPor ? nombreCompleto(h.asignadoPor) : h.origen === 'generado' ? 'Automático' : '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <DialogoAsignar
        modo={asignando ? { tipo: 'alumno', alumno: { ...alumno, plan: p ? { id: p.id, nombre: p.nombre, origen: p.origen, semanaVigente: p.semanaVigente, cantidadSemanas: p.cantidadSemanas, terminado: p.terminado, fechaInicio: p.fechaInicio } : null } } : null}
        alCerrar={() => setAsignando(false)}
        alAsignar={() => {
          plan.recargar()
          historial.recargar()
          alCambiar()
        }}
      />
    </Stack>
  )
}
