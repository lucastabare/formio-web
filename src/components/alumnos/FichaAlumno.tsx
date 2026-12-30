'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import EditRounded from '@mui/icons-material/EditRounded'
import PersonOffRounded from '@mui/icons-material/PersonOffRounded'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { MenuAcciones } from '@/components/comunes/MenuAcciones'
import { Encabezado } from '@/components/layout/Encabezado'
import { ChipEstado } from '@/components/usuarios/ChipEstado'
import { useAccionesUsuario } from '@/components/usuarios/useAccionesUsuario'
import { useCarga } from '@/hooks/useCarga'
import { useUsuario } from '@/redux'
import { api, ErrorApi } from '@/lib/cliente'
import { iniciales, nombreCompleto } from '@/lib/formato'
import { esAdmin } from '@/lib/roles'
import type { FichaAlumno as Ficha } from '@/lib/tipos'
import { colores } from '@/theme/tokens'
import { TabComidas } from './ficha/TabComidas'
import { TabEntrenamientos } from './ficha/TabEntrenamientos'
import { TabNotas } from './ficha/TabNotas'
import { TabPlan, textoSemana } from './ficha/TabPlan'
import { TabProgreso } from './ficha/TabProgreso'
import { TabResumen } from './ficha/TabResumen'

export const PESTANIAS = [
  { id: 'resumen', etiqueta: 'Resumen' },
  { id: 'progreso', etiqueta: 'Progreso' },
  { id: 'entrenamientos', etiqueta: 'Entrenamientos' },
  { id: 'comidas', etiqueta: 'Comidas' },
  { id: 'plan', etiqueta: 'Plan' },
  { id: 'notas', etiqueta: 'Notas' },
] as const

type IdPestania = (typeof PESTANIAS)[number]['id']

export function FichaAlumno({ alumnoId }: { alumnoId: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const parametros = useSearchParams()
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const pedida = parametros?.get('tab')
  const [pestania, setPestania] = useState<IdPestania>(PESTANIAS.some((p) => p.id === pedida) ? (pedida as IdPestania) : 'resumen')
  const { datos, cargando, error, errorOriginal, recargar, setDatos } = useCarga(() => api.get<Ficha>(`/alumnos/${alumnoId}/ficha`), [alumnoId])
  // 404 de la API: no existe o no es un alumno visible para este profe.
  const noExiste = errorOriginal instanceof ErrorApi && errorOriginal.status === 404

  const { acciones, dialogos } = useAccionesUsuario({
    tipo: 'alumno',
    esAdmin: admin,
    alCambiar: (u) => (datos ? setDatos({ ...datos, usuario: { ...datos.usuario, ...u } }) : recargar()),
  })

  const cambiarPestania = (id: IdPestania) => {
    setPestania(id)
    router.replace(`${pathname}?tab=${id}`, { scroll: false })
  }

  if (noExiste) {
    return (
      <Card>
        <Encabezado titulo="Alumno" migas={[{ etiqueta: 'Alumnos', href: '/alumnos' }]} />
        <EstadoVacio
          icono={<PersonOffRounded />}
          texto="No encontramos este alumno, o no está a tu cargo."
          accion={
            <Button component={Link} href="/alumnos" variant="outlined" color="inherit">
              Volver a alumnos
            </Button>
          }
        />
      </Card>
    )
  }

  const u = datos?.usuario
  return (
    <Stack spacing={4}>
      <Encabezado titulo={u ? nombreCompleto(u) : 'Alumno'} migas={[{ etiqueta: 'Alumnos', href: '/alumnos' }, { etiqueta: u ? nombreCompleto(u) : 'Ficha' }]} />
      {error ? (
        <Card>
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        </Card>
      ) : (
        <Card>
          <CardContent sx={{ p: { xs: 4, md: 6 } }}>
            {cargando || !u ? (
              <Skeleton variant="rounded" height={64} />
            ) : (
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems={{ md: 'center' }}>
                <Stack direction="row" spacing={4} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                  <Avatar sx={{ width: 56, height: 56, bgcolor: colores.rojoIndicador, color: colores.rojoHighlight, fontWeight: 700 }}>{iniciales(u)}</Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap="wrap">
                      <Typography variant="h3" component="h2">
                        {nombreCompleto(u)}
                      </Typography>
                      <ChipEstado activo={u.activo} />
                    </Stack>
                    <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                      {u.profe ? `Profe: ${nombreCompleto(u.profe)}` : 'Sin profe'}
                      {u.plan ? ` · ${u.plan.nombre} · ${textoSemana(u.plan)}` : ' · Sin plan'}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Button variant="outlined" color="inherit" startIcon={<EditRounded />} onClick={() => acciones(u)[0].alElegir()}>
                    Editar
                  </Button>
                  <MenuAcciones etiqueta="Más acciones" acciones={acciones(u).slice(1)} />
                </Stack>
              </Stack>
            )}
          </CardContent>
          <Tabs
            value={pestania}
            onChange={(_, v: IdPestania) => cambiarPestania(v)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Secciones de la ficha"
            sx={{ px: { xs: 2, md: 4 }, borderTop: `1px solid ${colores.borde}` }}
          >
            {PESTANIAS.map((p) => (
              <Tab key={p.id} value={p.id} label={p.etiqueta} id={`tab-${p.id}`} aria-controls={`panel-${p.id}`} sx={{ minHeight: 48 }} />
            ))}
          </Tabs>
        </Card>
      )}
      {datos ? (
        <Box role="tabpanel" id={`panel-${pestania}`} aria-labelledby={`tab-${pestania}`}>
          {pestania === 'resumen' ? <TabResumen ficha={datos} /> : null}
          {pestania === 'progreso' ? <TabProgreso alumnoId={alumnoId} /> : null}
          {pestania === 'entrenamientos' ? <TabEntrenamientos alumnoId={alumnoId} /> : null}
          {pestania === 'comidas' ? <TabComidas alumnoId={alumnoId} /> : null}
          {pestania === 'plan' ? <TabPlan alumno={datos.usuario} alCambiar={recargar} /> : null}
          {pestania === 'notas' ? <TabNotas alumnoId={alumnoId} /> : null}
        </Box>
      ) : null}
      {dialogos}
    </Stack>
  )
}
