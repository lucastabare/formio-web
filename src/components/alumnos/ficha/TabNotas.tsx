'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EditRounded from '@mui/icons-material/EditRounded'
import LockRounded from '@mui/icons-material/LockRounded'
import StickyNote2Rounded from '@mui/icons-material/StickyNote2Rounded'
import { DialogoConfirmar } from '@/components/comunes/DialogoConfirmar'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { MenuAcciones } from '@/components/comunes/MenuAcciones'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import { fechaHoraUtc, nombreCompleto } from '@/lib/formato'
import { mensajeDeError, notificar } from '@/lib/notificar'
import type { Nota } from '@/lib/tipos'

export const MAX_NOTA = 4000

export function TabNotas({ alumnoId }: { alumnoId: string }) {
  const notas = useCarga(() => api.get<Nota[]>(`/alumnos/${alumnoId}/notas`), [alumnoId])
  const [texto, setTexto] = useState('')
  const [editando, setEditando] = useState<{ id: string; texto: string } | null>(null)
  const [borrando, setBorrando] = useState<Nota | null>(null)
  const [enviando, setEnviando] = useState(false)

  const ejecutar = async (accion: () => Promise<void>, ok: string) => {
    setEnviando(true)
    try {
      await accion()
      notificar.exito(ok)
      notas.recargar()
    } catch (e) {
      notificar.error(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  const crear = () =>
    ejecutar(async () => {
      await api.post(`/alumnos/${alumnoId}/notas`, { texto: texto.trim() })
      setTexto('')
    }, 'Nota guardada.')

  const guardarEdicion = () =>
    editando &&
    ejecutar(async () => {
      await api.put(`/alumnos/${alumnoId}/notas/${editando.id}`, { texto: editando.texto.trim() })
      setEditando(null)
    }, 'Nota actualizada.')

  const borrar = () =>
    borrando &&
    ejecutar(async () => {
      await api.delete(`/alumnos/${alumnoId}/notas/${borrando.id}`)
      setBorrando(null)
    }, 'Nota eliminada.')

  const lista = [...(notas.datos ?? [])].sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion))

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="h5" component="h2">
              Notas privadas
            </Typography>
            <LockRounded sx={{ fontSize: 18, color: 'text.secondary' }} aria-hidden />
          </Stack>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 4 }}>Solo las ven los profes y el admin. El alumno nunca las ve.</Typography>
          <TextField
            label="Nueva nota"
            multiline
            minRows={3}
            fullWidth
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            slotProps={{ htmlInput: { maxLength: MAX_NOTA } }}
            helperText={`${texto.length}/${MAX_NOTA}`}
          />
          <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
            <Button variant="principal" disabled={!texto.trim() || enviando} onClick={() => void crear()}>
              Guardar nota
            </Button>
          </Stack>
        </CardContent>
      </Card>
      {notas.error ? (
        <Card>
          <ErrorCarga mensaje={notas.error} alReintentar={notas.recargar} />
        </Card>
      ) : notas.cargando ? (
        <Skeleton variant="rounded" height={120} />
      ) : lista.length === 0 ? (
        <Card>
          <EstadoVacio icono={<StickyNote2Rounded />} texto="Todavía no hay notas sobre este alumno." />
        </Card>
      ) : (
        lista.map((n) => (
          <Card key={n.id}>
            <CardContent sx={{ p: 5, '&:last-child': { pb: 5 } }}>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 2 }}>
                    {fechaHoraUtc(n.fechaCreacion)} · {n.autor ? nombreCompleto(n.autor) : 'Sin autor'}
                    {n.fechaModificacion ? ` · editada ${fechaHoraUtc(n.fechaModificacion)}` : ''}
                  </Typography>
                  {editando?.id === n.id ? (
                    <>
                      <TextField
                        label="Editar nota"
                        multiline
                        minRows={3}
                        fullWidth
                        autoFocus
                        value={editando.texto}
                        onChange={(e) => setEditando({ id: n.id, texto: e.target.value })}
                        slotProps={{ htmlInput: { maxLength: MAX_NOTA } }}
                      />
                      <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 3 }}>
                        <Button color="inherit" onClick={() => setEditando(null)} disabled={enviando}>
                          Cancelar
                        </Button>
                        <Button variant="principal" onClick={() => void guardarEdicion()} disabled={enviando || !editando.texto.trim()}>
                          Guardar
                        </Button>
                      </Stack>
                    </>
                  ) : (
                    <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '0.9375rem' }}>{n.texto}</Typography>
                  )}
                </Box>
                {n.editable && editando?.id !== n.id ? (
                  <MenuAcciones
                    etiqueta="Acciones de la nota"
                    acciones={[
                      { id: 'editar', etiqueta: 'Editar', icono: <EditRounded fontSize="small" />, alElegir: () => setEditando({ id: n.id, texto: n.texto }) },
                      { id: 'borrar', etiqueta: 'Eliminar', icono: <DeleteOutlineRounded fontSize="small" />, peligro: true, alElegir: () => setBorrando(n) },
                    ]}
                  />
                ) : null}
              </Stack>
            </CardContent>
          </Card>
        ))
      )}
      <DialogoConfirmar
        abierto={Boolean(borrando)}
        titulo="Eliminar nota"
        texto="La nota se borra para siempre."
        textoConfirmar="Eliminar"
        peligro
        cargando={enviando}
        alConfirmar={() => void borrar()}
        alCerrar={() => setBorrando(null)}
      />
    </Stack>
  )
}
