'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import DragIndicatorRounded from '@mui/icons-material/DragIndicatorRounded'
import { ImagenEjercicio } from '@/components/ejercicios/ImagenEjercicio'
import { tipoDe, type EjercicioEditor, type Errores, type TipoPrescripcion } from '@/lib/arbol'
import { colores } from '@/theme/tokens'
import { CampoNumero } from './CampoNumero'

export interface AccionesFila {
  cambiar: (cambios: Partial<EjercicioEditor>) => void
  cambiarTipo: (t: TipoPrescripcion) => void
  duplicar: () => void
  eliminar: () => void
}

/** Un ejercicio dentro de la rutina: handle para arrastrar, miniatura 48 px, nombre y campos inline. */
export function FilaEjercicio({ ejercicio: e, campo, errores, acciones, soloLectura }: {
  ejercicio: EjercicioEditor
  /** Prefijo de los campos de error: `semanas[0].rutinas[1].ejercicios[2]`. */
  campo: string
  errores: Errores
  acciones: AccionesFila
  soloLectura?: boolean
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: e.clave, disabled: soloLectura })
  const tipo = tipoDe(e)
  const err = (c: string) => errores[`${campo}.${c}`]
  const mensajes = [...new Set(['series', 'repsMin', 'repsMax', 'duracionMin', 'duracionSeg', 'descansoSeg', 'indicacion', 'ejercicioId'].map(err).filter(Boolean))]

  return (
    <Box
      ref={setNodeRef}
      data-testid={`fila-${e.nombre}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        border: `1px solid ${mensajes.length > 0 ? colores.rojoHighlight : colores.borde}`,
        borderRadius: 1.5,
        bgcolor: isDragging ? colores.superficie : colores.card,
        p: 2,
        position: 'relative',
        zIndex: isDragging ? 2 : undefined,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap={{ xs: 'wrap', lg: 'nowrap' }}>
        {soloLectura ? null : (
          <IconButton
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover ${e.nombre}`}
            sx={{ width: 32, height: 44, cursor: 'grab', color: 'text.secondary', touchAction: 'none' }}
          >
            <DragIndicatorRounded fontSize="small" />
          </IconButton>
        )}
        <ImagenEjercicio imagenes={e.imagenes} nombre={e.nombre} tamano={48} animar="hover" />
        <Box sx={{ minWidth: 140, flex: '1 1 160px' }}>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }} noWrap title={e.nombre}>
            {e.nombre}
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }} noWrap>
            {e.grupoMuscular ?? '—'}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap="wrap">
          <TextField
            select
            size="small"
            value={tipo}
            onChange={(ev) => acciones.cambiarTipo(ev.target.value as TipoPrescripcion)}
            disabled={soloLectura}
            slotProps={{ htmlInput: { 'aria-label': `Tipo de ${e.nombre}` } }}
            sx={{ width: 96 }}
          >
            <MenuItem value="reps">Reps</MenuItem>
            <MenuItem value="seg">Segundos</MenuItem>
            <MenuItem value="min">Minutos</MenuItem>
          </TextField>
          {tipo !== 'min' ? (
            <CampoNumero label="Series" valor={e.series} alCambiar={(v) => acciones.cambiar({ series: v })} error={err('series')} disabled={soloLectura} ancho={64} />
          ) : null}
          {tipo === 'reps' ? (
            <>
              <CampoNumero label="Reps mín" valor={e.repsMin} alCambiar={(v) => acciones.cambiar({ repsMin: v })} error={err('repsMin')} disabled={soloLectura} />
              <CampoNumero label="Reps máx" valor={e.repsMax} alCambiar={(v) => acciones.cambiar({ repsMax: v })} error={err('repsMax')} disabled={soloLectura} />
            </>
          ) : tipo === 'seg' ? (
            <CampoNumero label="Segundos" valor={e.duracionSeg} alCambiar={(v) => acciones.cambiar({ duracionSeg: v })} error={err('duracionSeg')} disabled={soloLectura} ancho={80} />
          ) : (
            <CampoNumero label="Minutos" valor={e.duracionMin} alCambiar={(v) => acciones.cambiar({ duracionMin: v })} error={err('duracionMin')} disabled={soloLectura} ancho={80} />
          )}
          <CampoNumero label="Descanso s" valor={e.descansoSeg} alCambiar={(v) => acciones.cambiar({ descansoSeg: v })} error={err('descansoSeg')} disabled={soloLectura} ancho={88} />
          <TextField
            size="small"
            label="Indicación"
            value={e.indicacion}
            onChange={(ev) => acciones.cambiar({ indicacion: ev.target.value })}
            error={Boolean(err('indicacion'))}
            disabled={soloLectura}
            slotProps={{ htmlInput: { maxLength: 200 } }}
            sx={{ width: { xs: '100%', sm: 200 } }}
          />
        </Stack>
        {soloLectura ? null : (
          <Stack direction="row">
            <Tooltip title="Duplicar">
              <IconButton aria-label={`Duplicar ${e.nombre}`} onClick={acciones.duplicar} sx={{ width: 44, height: 44 }}>
                <ContentCopyRounded fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Quitar">
              <IconButton aria-label={`Quitar ${e.nombre}`} onClick={acciones.eliminar} sx={{ width: 44, height: 44 }}>
                <DeleteOutlineRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
      </Stack>
      {mensajes.length > 0 ? (
        <Typography role="alert" sx={{ fontSize: '0.75rem', color: 'error.main', mt: 1, pl: soloLectura ? 0 : 10 }}>
          {mensajes.join(' ')}
        </Typography>
      ) : null}
    </Box>
  )
}
