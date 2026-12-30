'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import AssignmentIndRounded from '@mui/icons-material/AssignmentIndRounded'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded'
import PublicRounded from '@mui/icons-material/PublicRounded'
import ViewWeekRounded from '@mui/icons-material/ViewWeekRounded'
import { CampoBusqueda } from '@/components/comunes/CampoBusqueda'
import { DialogoConfirmar } from '@/components/comunes/DialogoConfirmar'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { FiltroChips } from '@/components/comunes/FiltroChips'
import { MenuAcciones, type AccionMenu } from '@/components/comunes/MenuAcciones'
import { Encabezado } from '@/components/layout/Encabezado'
import { useCarga } from '@/hooks/useCarga'
import { useDebounce } from '@/hooks/useDebounce'
import { api } from '@/lib/cliente'
import { NIVELES, OBJETIVOS, etiquetaNivel, etiquetaObjetivo, nombreCompleto } from '@/lib/formato'
import { mensajeDeError, notificar } from '@/lib/notificar'
import type { NivelPlantilla, ObjetivoPlantilla, Paginado, Plantilla, PlantillaResumen } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'
import { DialogoAsignar } from './DialogoAsignar'

type Alcance = 'todas' | 'propias' | 'globales'

/** Solo se elimina una plantilla propia (editable) sin asignaciones activas, igual que en la API. */
export const puedeEliminar = (p: Pick<PlantillaResumen, 'editable' | 'asignacionesActivas'>) => p.editable && p.asignacionesActivas === 0

export function ListaPlantillas() {
  const router = useRouter()
  const [buscar, setBuscar] = useState('')
  const busqueda = useDebounce(buscar, 300)
  const [objetivo, setObjetivo] = useState<ObjetivoPlantilla | ''>('')
  const [nivel, setNivel] = useState<NivelPlantilla | ''>('')
  const [alcance, setAlcance] = useState<Alcance>('todas')
  const [asignar, setAsignar] = useState<PlantillaResumen | null>(null)
  const [borrar, setBorrar] = useState<PlantillaResumen | null>(null)
  const [enviando, setEnviando] = useState(false)
  const { datos, cargando, error, recargar } = useCarga(
    () =>
      api.get<Paginado<PlantillaResumen>>('/plantillas', {
        buscar: busqueda.trim() || undefined,
        objetivo: objetivo || undefined,
        nivel: nivel || undefined,
        alcance: alcance === 'todas' ? undefined : alcance,
        tamanio: 100,
      }),
    [busqueda, objetivo, nivel, alcance],
  )

  const duplicar = async (p: PlantillaResumen) => {
    try {
      const r = await api.post<Plantilla>(`/plantillas/${p.id}/duplicar`, { nombre: null })
      notificar.exito('Plantilla duplicada.')
      router.push(`/plantillas/${r.id}`)
    } catch (e) {
      notificar.error(mensajeDeError(e))
    }
  }

  const eliminar = async () => {
    if (!borrar) return
    setEnviando(true)
    try {
      await api.delete(`/plantillas/${borrar.id}`)
      notificar.exito('Plantilla eliminada.')
      setBorrar(null)
      recargar()
    } catch (e) {
      notificar.error(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  const acciones = (p: PlantillaResumen): AccionMenu[] => [
    { id: 'abrir', etiqueta: p.editable ? 'Abrir y editar' : 'Abrir', icono: <OpenInNewRounded fontSize="small" />, alElegir: () => router.push(`/plantillas/${p.id}`) },
    { id: 'duplicar', etiqueta: 'Duplicar', icono: <ContentCopyRounded fontSize="small" />, alElegir: () => void duplicar(p) },
    { id: 'asignar', etiqueta: 'Asignar a alumnos', icono: <AssignmentIndRounded fontSize="small" />, alElegir: () => setAsignar(p) },
    {
      id: 'eliminar',
      etiqueta: p.asignacionesActivas > 0 ? 'Eliminar (tiene alumnos con el plan)' : 'Eliminar',
      icono: <DeleteOutlineRounded fontSize="small" />,
      peligro: true,
      deshabilitada: !puedeEliminar(p),
      alElegir: () => setBorrar(p),
    },
  ]

  const items = datos?.items ?? []
  const conFiltros = Boolean(busqueda || objetivo || nivel || alcance !== 'todas')

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Plantillas" />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }}>
        <CampoBusqueda valor={buscar} alCambiar={setBuscar} placeholder="Buscar plantillas" sx={{ flex: 1, maxWidth: { md: 360 } }} />
        <TextField select size="small" label="Objetivo" value={objetivo} onChange={(e) => setObjetivo(e.target.value as ObjetivoPlantilla | '')} sx={{ minWidth: 160 }}>
          <MenuItem value="">Todos</MenuItem>
          {OBJETIVOS.map((o) => (
            <MenuItem key={o.valor} value={o.valor}>
              {o.etiqueta}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="Nivel" value={nivel} onChange={(e) => setNivel(e.target.value as NivelPlantilla | '')} sx={{ minWidth: 160 }}>
          <MenuItem value="">Todos</MenuItem>
          {NIVELES.map((o) => (
            <MenuItem key={o.valor} value={o.valor}>
              {o.etiqueta}
            </MenuItem>
          ))}
        </TextField>
        <Box sx={{ flex: 1 }} />
        <Button component={Link} href="/plantillas/nueva" variant="principal" startIcon={<AddRounded />}>
          Nueva plantilla
        </Button>
      </Stack>
      <FiltroChips<Alcance>
        etiqueta="Mostrar"
        valor={alcance}
        alCambiar={setAlcance}
        opciones={[
          { valor: 'todas', etiqueta: 'Todas' },
          { valor: 'propias', etiqueta: 'Propias' },
          { valor: 'globales', etiqueta: 'Globales' },
        ]}
      />
      {error ? (
        <Card>
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        </Card>
      ) : cargando ? (
        <GrillaPlantillas>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={180} />
          ))}
        </GrillaPlantillas>
      ) : items.length === 0 ? (
        <Card>
          <EstadoVacio
            icono={<ViewWeekRounded />}
            texto={conFiltros ? 'No hay plantillas con esos filtros.' : 'Todavía no hay plantillas.'}
            accion={
              <Button component={Link} href="/plantillas/nueva" variant="principal" startIcon={<AddRounded />}>
                Nueva plantilla
              </Button>
            }
          />
        </Card>
      ) : (
        <GrillaPlantillas>
          {items.map((p) => (
            <Card key={p.id} sx={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <CardActionArea component={Link} href={`/plantillas/${p.id}`} sx={{ p: 5, flex: 1, alignItems: 'flex-start', display: 'flex', flexDirection: 'column' }}>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ pr: 10, mb: 2, minWidth: 0, width: '100%' }}>
                  <Typography variant="h5" component="h2" sx={{ minWidth: 0 }} noWrap title={p.nombre}>
                    {p.nombre}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" sx={{ mb: 3 }}>
                  <Chip size="small" label={etiquetaObjetivo(p.objetivo)} sx={{ bgcolor: colores.rojoIndicador, color: pilares.entrenamiento }} />
                  <Chip size="small" variant="outlined" label={etiquetaNivel(p.nivel)} />
                  {p.global ? (
                    <Chip size="small" variant="outlined" icon={<PublicRounded />} label="Global" sx={{ color: colores.info, borderColor: colores.info, '& .MuiChip-icon': { color: colores.info } }} />
                  ) : (
                    <Chip size="small" variant="outlined" label={p.propietario ? `Propia · ${nombreCompleto(p.propietario)}` : 'Propia'} />
                  )}
                </Stack>
                {p.descripcion ? (
                  <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.descripcion}
                  </Typography>
                ) : null}
                <Box sx={{ flex: 1 }} />
                <Stack direction="row" spacing={5} useFlexGap flexWrap="wrap">
                  <Metrica valor={p.semanas} etiqueta={p.semanas === 1 ? 'semana' : 'semanas'} />
                  <Metrica valor={p.diasPorSemana} etiqueta="días por semana" />
                  <Metrica valor={p.asignacionesActivas} etiqueta={p.asignacionesActivas === 1 ? 'alumno' : 'alumnos'} />
                </Stack>
              </CardActionArea>
              <Box sx={{ position: 'absolute', top: 12, right: 8 }}>
                <MenuAcciones etiqueta={`Acciones de ${p.nombre}`} acciones={acciones(p)} />
              </Box>
            </Card>
          ))}
        </GrillaPlantillas>
      )}
      <DialogoAsignar modo={asignar ? { tipo: 'plantilla', plantilla: asignar } : null} alCerrar={() => setAsignar(null)} alAsignar={recargar} />
      <DialogoConfirmar
        abierto={Boolean(borrar)}
        titulo="Eliminar plantilla"
        texto={`Se borra "${borrar?.nombre}". Los planes que ya se asignaron con ella no cambian.`}
        textoConfirmar="Eliminar"
        peligro
        cargando={enviando}
        alConfirmar={() => void eliminar()}
        alCerrar={() => setBorrar(null)}
      />
    </Stack>
  )
}

function GrillaPlantillas({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' } }}>{children}</Box>
}

function Metrica({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  return (
    <Stack direction="row" spacing={1} alignItems="baseline">
      <Typography variant="numero" sx={{ fontWeight: 700, fontSize: '1.125rem' }}>
        {valor}
      </Typography>
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{etiqueta}</Typography>
    </Stack>
  )
}
