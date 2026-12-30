'use client'

import Link from 'next/link'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CloseRounded from '@mui/icons-material/CloseRounded'
import EditRounded from '@mui/icons-material/EditRounded'
import { Dato, GrillaDatos } from '@/components/comunes/Dato'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import { nombreCompleto } from '@/lib/formato'
import type { Ejercicio } from '@/lib/tipos'
import { ChipOrigen } from './ChipOrigen'
import { ImagenEjercicio } from './ImagenEjercicio'

export function DetalleEjercicio({ id, alCerrar }: { id: string | null; alCerrar: () => void }) {
  return (
    <Drawer anchor="right" open={Boolean(id)} onClose={alCerrar} PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, borderRadius: 0 } }}>
      {id ? <Contenido id={id} alCerrar={alCerrar} /> : null}
    </Drawer>
  )
}

function Contenido({ id, alCerrar }: { id: string; alCerrar: () => void }) {
  const { datos: e, cargando, error, recargar } = useCarga(() => api.get<Ejercicio>(`/ejercicios/${id}`), [id])
  return (
    <Stack sx={{ height: '100%' }} role="region" aria-label="Detalle del ejercicio">
      <Stack direction="row" alignItems="center" spacing={2} sx={{ px: 5, py: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h5" component="h2" sx={{ flex: 1, minWidth: 0 }} noWrap title={e?.nombre}>
          {e?.nombre ?? 'Ejercicio'}
        </Typography>
        <IconButton aria-label="Cerrar" onClick={alCerrar} sx={{ width: 44, height: 44 }}>
          <CloseRounded />
        </IconButton>
      </Stack>
      <Box sx={{ flex: 1, overflowY: 'auto', p: 5 }}>
        {error ? (
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        ) : cargando || !e ? (
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={280} />
            <Skeleton height={32} />
            <Skeleton height={120} />
          </Stack>
        ) : (
          <Stack spacing={5}>
            <ImagenEjercicio imagenes={e.imagenes} nombre={e.nombre} animar="siempre" />
            <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap="wrap">
              <ChipOrigen origen={e.origen} />
              {e.nombre !== e.nombreOriginal ? <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{e.nombreOriginal}</Typography> : null}
            </Stack>
            <GrillaDatos min={140}>
              <Dato etiqueta="Músculo principal" valor={e.grupoMuscular ?? '—'} />
              <Dato etiqueta="Equipamiento" valor={e.equipamiento ?? '—'} />
              {e.nivel ? <Dato etiqueta="Nivel" valor={e.nivel} /> : null}
              {e.creadoPor ? <Dato etiqueta="Creado por" valor={nombreCompleto(e.creadoPor)} /> : null}
            </GrillaDatos>
            {e.musculosSecundarios.length > 0 ? (
              <Box>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 2 }}>Músculos secundarios</Typography>
                <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap">
                  {e.musculosSecundarios.map((m) => (
                    <Chip key={m} size="small" label={m} variant="outlined" />
                  ))}
                </Stack>
              </Box>
            ) : null}
            <Box>
              <Typography variant="h6" component="h3" sx={{ mb: 2 }}>
                Instrucciones
              </Typography>
              {e.instrucciones.length === 0 ? (
                <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>Sin instrucciones.</Typography>
              ) : (
                <Box component="ol" sx={{ pl: 5, m: 0, display: 'grid', gap: 2 }}>
                  {e.instrucciones.map((paso, i) => (
                    <li key={i}>
                      <Typography sx={{ fontSize: '0.875rem' }}>{paso}</Typography>
                    </li>
                  ))}
                </Box>
              )}
              {e.origen === 'catalogo' && !e.instruccionesTraducidas ? (
                <Typography sx={{ fontSize: '0.75rem', color: 'warning.main', mt: 2 }}>Todavía sin traducir: se muestran en inglés.</Typography>
              ) : null}
            </Box>
          </Stack>
        )}
      </Box>
      {e?.editable ? (
        <Stack direction="row" justifyContent="flex-end" sx={{ px: 5, py: 3, borderTop: 1, borderColor: 'divider' }}>
          <Button component={Link} href={`/ejercicios/${e.id}/editar`} variant="principal" startIcon={<EditRounded />}>
            {e.origen === 'catalogo' ? 'Editar traducción' : 'Editar'}
          </Button>
        </Stack>
      ) : null}
    </Stack>
  )
}
