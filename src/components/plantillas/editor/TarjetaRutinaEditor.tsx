'use client'

import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import DragIndicatorRounded from '@mui/icons-material/DragIndicatorRounded'
import { MenuAcciones } from '@/components/comunes/MenuAcciones'
import { DIAS_SEMANA } from '@/lib/formato'
import type { EjercicioEditor, Errores, RutinaEditor, TipoPrescripcion } from '@/lib/arbol'
import type { DiaSemana } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'
import { FilaEjercicio } from './FilaEjercicio'
import { anunciosOrden, useSensoresOrden } from './sensores'

export interface AccionesRutina {
  cambiar: (c: Partial<Pick<RutinaEditor, 'letra' | 'nombre' | 'diaSugerido'>>) => void
  duplicar: () => void
  eliminar: () => void
  agregarEjercicios: () => void
  moverEjercicio: (desde: number, hasta: number) => void
  cambiarEjercicio: (e: number, c: Partial<EjercicioEditor>) => void
  cambiarTipo: (e: number, t: TipoPrescripcion) => void
  duplicarEjercicio: (e: number) => void
  eliminarEjercicio: (e: number) => void
}

export function TarjetaRutinaEditor({ rutina, campo, errores, acciones, soloLectura, puedeEliminar }: {
  rutina: RutinaEditor
  campo: string
  errores: Errores
  acciones: AccionesRutina
  soloLectura?: boolean
  puedeEliminar: boolean
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: rutina.clave, disabled: soloLectura })
  const sensores = useSensoresOrden()
  const errLetra = errores[`${campo}.letra`]
  const errNombre = errores[`${campo}.nombre`]
  const errEjercicios = errores[`${campo}.ejercicios`]

  const alSoltar = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const desde = rutina.ejercicios.findIndex((e) => e.clave === active.id)
    const hasta = rutina.ejercicios.findIndex((e) => e.clave === over.id)
    if (desde >= 0 && hasta >= 0) acciones.moverEjercicio(desde, hasta)
  }

  return (
    <Card
      ref={setNodeRef}
      component="section"
      aria-label={`Rutina ${rutina.letra}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{ position: 'relative', zIndex: isDragging ? 3 : undefined, borderColor: isDragging ? colores.rojoHighlight : undefined }}
    >
      <Stack direction="row" spacing={3} alignItems="center" sx={{ p: { xs: 3, md: 4 }, borderBottom: `1px solid ${colores.borde}` }} useFlexGap flexWrap="wrap">
        {soloLectura ? null : (
          <IconButton
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover rutina ${rutina.letra}`}
            sx={{ width: 32, height: 44, cursor: 'grab', color: 'text.secondary', touchAction: 'none' }}
          >
            <DragIndicatorRounded />
          </IconButton>
        )}
        <InputBase
          value={rutina.letra}
          onChange={(e) => acciones.cambiar({ letra: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) })}
          readOnly={soloLectura}
          inputProps={{ 'aria-label': 'Letra de la rutina', maxLength: 2, 'aria-invalid': Boolean(errLetra) || undefined }}
          title={errLetra}
          sx={{
            width: 56,
            fontFamily: 'var(--fuente-titulos)',
            fontWeight: 700,
            fontSize: '2rem',
            color: pilares.entrenamiento,
            '& input': { textAlign: 'center', p: 0 },
            borderRadius: 1.5,
            border: `1px solid ${errLetra ? colores.rojoHighlight : 'transparent'}`,
            '&:hover': { borderColor: soloLectura ? 'transparent' : colores.borde },
          }}
        />
        <InputBase
          value={rutina.nombre}
          onChange={(e) => acciones.cambiar({ nombre: e.target.value })}
          readOnly={soloLectura}
          placeholder="Nombre de la rutina"
          inputProps={{ 'aria-label': `Nombre de la rutina ${rutina.letra}`, maxLength: 80, 'aria-invalid': Boolean(errNombre) || undefined }}
          sx={{
            flex: '1 1 200px',
            fontWeight: 600,
            fontSize: '1.0625rem',
            px: 2,
            minHeight: 44,
            borderRadius: 1.5,
            border: `1px solid ${errNombre ? colores.rojoHighlight : 'transparent'}`,
            '&:hover': { borderColor: soloLectura ? 'transparent' : colores.borde },
            '&.Mui-focused': { borderColor: colores.rojoHighlight },
          }}
        />
        <TextField
          select
          size="small"
          label="Día sugerido"
          value={rutina.diaSugerido ?? ''}
          onChange={(e) => acciones.cambiar({ diaSugerido: (e.target.value || null) as DiaSemana | null })}
          disabled={soloLectura}
          sx={{ width: 170 }}
        >
          <MenuItem value="">Cualquier día</MenuItem>
          {DIAS_SEMANA.map((d) => (
            <MenuItem key={d.valor} value={d.valor}>
              {d.etiqueta}
            </MenuItem>
          ))}
        </TextField>
        {soloLectura ? null : (
          <MenuAcciones
            etiqueta={`Acciones de la rutina ${rutina.letra}`}
            acciones={[
              { id: 'duplicar', etiqueta: 'Duplicar rutina', icono: <ContentCopyRounded fontSize="small" />, alElegir: acciones.duplicar },
              { id: 'eliminar', etiqueta: 'Eliminar rutina', icono: <DeleteOutlineRounded fontSize="small" />, peligro: true, deshabilitada: !puedeEliminar, alElegir: acciones.eliminar },
            ]}
          />
        )}
      </Stack>
      {errLetra || errNombre ? (
        <Typography role="alert" sx={{ fontSize: '0.75rem', color: 'error.main', px: 4, pt: 2 }}>
          {[errLetra, errNombre].filter(Boolean).join(' ')}
        </Typography>
      ) : null}
      <Box sx={{ p: { xs: 3, md: 4 } }}>
        <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={alSoltar} accessibility={{ announcements: anunciosOrden }}>
          <SortableContext items={rutina.ejercicios.map((e) => e.clave)} strategy={verticalListSortingStrategy}>
            <Stack spacing={2} component="ol" aria-label={`Ejercicios de la rutina ${rutina.letra}`} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {rutina.ejercicios.map((e, i) => (
                <li key={e.clave}>
                  <FilaEjercicio
                    ejercicio={e}
                    campo={`${campo}.ejercicios[${i}]`}
                    errores={errores}
                    soloLectura={soloLectura}
                    acciones={{
                      cambiar: (c) => acciones.cambiarEjercicio(i, c),
                      cambiarTipo: (t) => acciones.cambiarTipo(i, t),
                      duplicar: () => acciones.duplicarEjercicio(i),
                      eliminar: () => acciones.eliminarEjercicio(i),
                    }}
                  />
                </li>
              ))}
            </Stack>
          </SortableContext>
        </DndContext>
        {rutina.ejercicios.length === 0 ? (
          <Typography sx={{ fontSize: '0.875rem', color: errEjercicios ? 'error.main' : 'text.secondary', py: 2 }} role={errEjercicios ? 'alert' : undefined}>
            {errEjercicios ?? 'Todavía no tiene ejercicios.'}
          </Typography>
        ) : errEjercicios ? (
          <Typography role="alert" sx={{ fontSize: '0.75rem', color: 'error.main', mt: 2 }}>
            {errEjercicios}
          </Typography>
        ) : null}
        {soloLectura ? null : (
          <Button startIcon={<AddRounded />} onClick={acciones.agregarEjercicios} sx={{ mt: 3 }} color="inherit" variant="outlined">
            Agregar ejercicio
          </Button>
        )}
      </Box>
    </Card>
  )
}
