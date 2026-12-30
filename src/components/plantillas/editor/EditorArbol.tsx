'use client'

import { useState } from 'react'
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import { DialogoConfirmar } from '@/components/comunes/DialogoConfirmar'
import { MenuAcciones } from '@/components/comunes/MenuAcciones'
import { erroresDeSemana, LIMITES, ops, type Errores, type SemanaEditor } from '@/lib/arbol'
import type { EjercicioResumen } from '@/lib/tipos'
import { colores } from '@/theme/tokens'
import { anunciosOrden, useSensoresOrden } from './sensores'
import { SelectorEjercicios } from './SelectorEjercicios'
import { TarjetaRutinaEditor } from './TarjetaRutinaEditor'

/**
 * Semanas como pestañas (con "+" y un menú para la semana activa: duplicar, mover, eliminar) y, dentro, las rutinas
 * como cards que se reordenan arrastrando, con sus ejercicios.
 */
export function EditorArbol({ semanas, alCambiar, errores, soloLectura, semanaActiva, alCambiarSemana }: {
  semanas: SemanaEditor[]
  alCambiar: (s: SemanaEditor[]) => void
  errores: Errores
  soloLectura?: boolean
  semanaActiva: number
  alCambiarSemana: (s: number) => void
}) {
  const sensores = useSensoresOrden()
  const [selector, setSelector] = useState<{ s: number; r: number } | null>(null)
  const [borrar, setBorrar] = useState<{ tipo: 'semana'; s: number } | { tipo: 'rutina'; s: number; r: number } | null>(null)
  const s = Math.min(semanaActiva, Math.max(semanas.length - 1, 0))
  const semana = semanas[s]

  const alSoltarRutina = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || !semana) return
    const desde = semana.rutinas.findIndex((r) => r.clave === active.id)
    const hasta = semana.rutinas.findIndex((r) => r.clave === over.id)
    if (desde >= 0 && hasta >= 0) alCambiar(ops.moverRutina(semanas, s, desde, hasta))
  }

  const confirmarBorrado = () => {
    if (!borrar) return
    if (borrar.tipo === 'semana') {
      alCambiar(ops.eliminarSemana(semanas, borrar.s))
      alCambiarSemana(Math.max(0, borrar.s - 1))
    } else alCambiar(ops.eliminarRutina(semanas, borrar.s, borrar.r))
    setBorrar(null)
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ borderBottom: `1px solid ${colores.borde}`, mb: 4 }}>
        <Tabs value={s} onChange={(_, v: number) => alCambiarSemana(v)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile aria-label="Semanas" sx={{ flex: 1, minWidth: 0 }}>
          {semanas.map((sem, i) => {
            const conErrores = erroresDeSemana(errores, i)
            return (
              <Tab
                key={sem.clave}
                value={i}
                sx={{ minHeight: 48 }}
                label={
                  <Badge color="error" variant="dot" invisible={conErrores === 0}>
                    <span>Semana {i + 1}</span>
                  </Badge>
                }
                aria-label={`Semana ${i + 1}${conErrores > 0 ? ' (con errores)' : ''}`}
              />
            )
          })}
        </Tabs>
        {soloLectura ? null : (
          <>
            <Tooltip title="Agregar semana">
              <span>
                <IconButton
                  aria-label="Agregar semana"
                  disabled={semanas.length >= LIMITES.semanas}
                  onClick={() => {
                    alCambiar(ops.agregarSemana(semanas))
                    alCambiarSemana(semanas.length)
                  }}
                  sx={{ width: 44, height: 44 }}
                >
                  <AddRounded />
                </IconButton>
              </span>
            </Tooltip>
            {semana ? (
              <MenuAcciones
                etiqueta={`Acciones de la semana ${s + 1}`}
                acciones={[
                  {
                    id: 'dup-sig',
                    etiqueta: 'Duplicar a continuación',
                    icono: <ContentCopyRounded fontSize="small" />,
                    deshabilitada: semanas.length >= LIMITES.semanas,
                    alElegir: () => {
                      alCambiar(ops.duplicarSemana(semanas, s, s))
                      alCambiarSemana(s + 1)
                    },
                  },
                  {
                    id: 'dup-fin',
                    etiqueta: 'Duplicar al final',
                    icono: <ContentCopyRounded fontSize="small" />,
                    deshabilitada: semanas.length >= LIMITES.semanas,
                    alElegir: () => {
                      alCambiar(ops.duplicarSemana(semanas, s))
                      alCambiarSemana(semanas.length)
                    },
                  },
                  {
                    id: 'izq',
                    etiqueta: 'Mover a la izquierda',
                    icono: <ArrowBackRounded fontSize="small" />,
                    deshabilitada: s === 0,
                    alElegir: () => {
                      alCambiar(ops.moverSemana(semanas, s, s - 1))
                      alCambiarSemana(s - 1)
                    },
                  },
                  {
                    id: 'der',
                    etiqueta: 'Mover a la derecha',
                    icono: <ArrowForwardRounded fontSize="small" />,
                    deshabilitada: s === semanas.length - 1,
                    alElegir: () => {
                      alCambiar(ops.moverSemana(semanas, s, s + 1))
                      alCambiarSemana(s + 1)
                    },
                  },
                  {
                    id: 'eliminar',
                    etiqueta: 'Eliminar semana',
                    icono: <DeleteOutlineRounded fontSize="small" />,
                    peligro: true,
                    deshabilitada: semanas.length === 1,
                    alElegir: () => setBorrar({ tipo: 'semana', s }),
                  },
                ]}
              />
            ) : null}
          </>
        )}
      </Stack>

      {errores.semanas ? (
        <Typography role="alert" sx={{ color: 'error.main', fontSize: '0.875rem', mb: 3 }}>
          {errores.semanas}
        </Typography>
      ) : null}

      {semana ? (
        <Box role="tabpanel" aria-label={`Semana ${s + 1}`}>
          {errores[`semanas[${s}].rutinas`] ? (
            <Typography role="alert" sx={{ color: 'error.main', fontSize: '0.875rem', mb: 3 }}>
              {errores[`semanas[${s}].rutinas`]}
            </Typography>
          ) : null}
          <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={alSoltarRutina} accessibility={{ announcements: anunciosOrden }}>
            <SortableContext items={semana.rutinas.map((r) => r.clave)} strategy={verticalListSortingStrategy}>
              <Stack spacing={3}>
                {semana.rutinas.map((rutina, r) => (
                  <TarjetaRutinaEditor
                    key={rutina.clave}
                    rutina={rutina}
                    campo={`semanas[${s}].rutinas[${r}]`}
                    errores={errores}
                    soloLectura={soloLectura}
                    puedeEliminar={semana.rutinas.length > 1}
                    acciones={{
                      cambiar: (c) => alCambiar(ops.actualizarRutina(semanas, s, r, c)),
                      duplicar: () => alCambiar(ops.duplicarRutina(semanas, s, r)),
                      eliminar: () => setBorrar({ tipo: 'rutina', s, r }),
                      agregarEjercicios: () => setSelector({ s, r }),
                      moverEjercicio: (desde, hasta) => alCambiar(ops.moverEjercicio(semanas, s, r, desde, hasta)),
                      cambiarEjercicio: (e, c) => alCambiar(ops.actualizarEjercicio(semanas, s, r, e, c)),
                      cambiarTipo: (e, t) => alCambiar(ops.cambiarTipo(semanas, s, r, e, t)),
                      duplicarEjercicio: (e) => alCambiar(ops.duplicarEjercicio(semanas, s, r, e)),
                      eliminarEjercicio: (e) => alCambiar(ops.eliminarEjercicio(semanas, s, r, e)),
                    }}
                  />
                ))}
              </Stack>
            </SortableContext>
          </DndContext>
          {soloLectura ? null : (
            <Button
              startIcon={<AddRounded />}
              onClick={() => alCambiar(ops.agregarRutina(semanas, s))}
              disabled={semana.rutinas.length >= LIMITES.rutinasPorSemana}
              variant="outlined"
              color="inherit"
              sx={{ mt: 3 }}
            >
              Agregar rutina
            </Button>
          )}
        </Box>
      ) : null}

      <SelectorEjercicios
        abierto={Boolean(selector)}
        alCerrar={() => setSelector(null)}
        alAgregar={(elegidos: EjercicioResumen[]) => selector && alCambiar(ops.agregarEjercicios(semanas, selector.s, selector.r, elegidos))}
      />
      <DialogoConfirmar
        abierto={Boolean(borrar)}
        titulo={borrar?.tipo === 'semana' ? `Eliminar la semana ${borrar.s + 1}` : 'Eliminar rutina'}
        texto={borrar?.tipo === 'semana' ? 'Se borran sus rutinas y ejercicios. Las semanas siguientes se renumeran.' : 'Se borra la rutina con sus ejercicios.'}
        textoConfirmar="Eliminar"
        peligro
        alConfirmar={confirmarBorrado}
        alCerrar={() => setBorrar(null)}
      />
    </Box>
  )
}
