'use client'

import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useCarga } from '@/hooks/useCarga'
import { useDebounce } from '@/hooks/useDebounce'
import { api } from '@/lib/cliente'
import { proximoLunes } from '@/lib/fechas'
import { etiquetaNivel, etiquetaObjetivo, fecha, nombreCompleto } from '@/lib/formato'
import { mensajeDeError, notificar } from '@/lib/notificar'
import type { Paginado, PlantillaResumen, Usuario } from '@/lib/tipos'
import { cargarPlantillasParaSelector } from './cargas'

export type ModoAsignar = { tipo: 'plantilla'; plantilla: Pick<PlantillaResumen, 'id' | 'nombre'> } | { tipo: 'alumno'; alumno: Usuario }

/** Alumnos que ya tienen un plan activo que la asignación va a cerrar. */
export function planesQueSeCierran(alumnos: Usuario[]): { alumno: Usuario; texto: string }[] {
  return alumnos
    .filter((a) => a.plan)
    .map((a) => ({
      alumno: a,
      texto:
        a.plan?.origen === 'generado'
          ? `${nombreCompleto(a)} deja el plan automático.`
          : `${nombreCompleto(a)}: se cierra "${a.plan?.nombre}" (desde ${fecha(a.plan?.fechaInicio)}) y queda en su historial.`,
    }))
}

/**
 * Asignar una plantilla: desde la plantilla se eligen uno o varios alumnos; desde el alumno, la plantilla. Fecha de
 * inicio por defecto el próximo lunes. Antes de confirmar avisa qué planes activos se van a cerrar.
 */
export function DialogoAsignar({ modo, alCerrar, alAsignar }: { modo: ModoAsignar | null; alCerrar: () => void; alAsignar?: () => void }) {
  if (!modo) return null
  return <Contenido modo={modo} alCerrar={alCerrar} alAsignar={alAsignar} />
}

function Contenido({ modo, alCerrar, alAsignar }: { modo: ModoAsignar; alCerrar: () => void; alAsignar?: () => void }) {
  const [alumnos, setAlumnos] = useState<Usuario[]>(modo.tipo === 'alumno' ? [modo.alumno] : [])
  const [plantillaId, setPlantillaId] = useState(modo.tipo === 'plantilla' ? modo.plantilla.id : '')
  const [fechaInicio, setFechaInicio] = useState(proximoLunes())
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [texto, setTexto] = useState('')
  const busqueda = useDebounce(texto, 300)

  const plantillas = useCarga(() => (modo.tipo === 'alumno' ? cargarPlantillasParaSelector() : Promise.resolve(null)), [modo.tipo])
  const opciones = useCarga(
    () =>
      modo.tipo === 'plantilla'
        ? api.get<Paginado<Usuario>>('/usuarios', { rol: 'alumno', estado: 'activo', buscar: busqueda || undefined, tamanio: 50, orden: 'nombre' })
        : Promise.resolve(null),
    [modo.tipo, busqueda],
  )

  const cierres = planesQueSeCierran(alumnos)
  const nombrePlantilla = modo.tipo === 'plantilla' ? modo.plantilla.nombre : plantillas.datos?.items.find((p) => p.id === plantillaId)?.nombre
  const valido = alumnos.length > 0 && plantillaId && /^\d{4}-\d{2}-\d{2}$/.test(fechaInicio)

  const asignar = async () => {
    setEnviando(true)
    try {
      await api.post(`/plantillas/${plantillaId}/asignar`, { alumnoIds: alumnos.map((a) => a.id), fechaInicio })
      notificar.exito(alumnos.length === 1 ? `Plan asignado a ${nombreCompleto(alumnos[0])}.` : `Plan asignado a ${alumnos.length} alumnos.`)
      alAsignar?.()
      alCerrar()
    } catch (e) {
      notificar.error(mensajeDeError(e))
      setConfirmando(false)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialog open onClose={enviando ? undefined : alCerrar} maxWidth="sm" fullWidth aria-labelledby="asignar-titulo">
      <DialogTitle id="asignar-titulo">{confirmando ? 'Confirmar asignación' : 'Asignar plan'}</DialogTitle>
      <DialogContent>
        {confirmando ? (
          <Stack spacing={4}>
            <Typography>
              Vas a asignar <strong>{nombrePlantilla}</strong> a {alumnos.length === 1 ? nombreCompleto(alumnos[0]) : `${alumnos.length} alumnos`}, empezando el{' '}
              <strong>{fecha(fechaInicio)}</strong>. Cada alumno recibe una copia: si después cambiás la plantilla, su plan no cambia.
            </Typography>
            {cierres.length > 0 ? (
              <Alert severity="warning">
                <Typography sx={{ fontWeight: 600, mb: 1, fontSize: '0.875rem' }}>Planes que se van a cerrar</Typography>
                <Box component="ul" sx={{ m: 0, pl: 5 }}>
                  {cierres.map((c) => (
                    <li key={c.alumno.id}>
                      <Typography sx={{ fontSize: '0.875rem' }}>{c.texto}</Typography>
                    </li>
                  ))}
                </Box>
              </Alert>
            ) : null}
          </Stack>
        ) : (
          <Stack spacing={4} sx={{ pt: 2 }}>
            {modo.tipo === 'plantilla' ? (
              <>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>Plantilla: {modo.plantilla.nombre}</Typography>
                <Autocomplete
                  multiple
                  disableCloseOnSelect
                  options={opciones.datos?.items ?? []}
                  loading={opciones.cargando}
                  value={alumnos}
                  onChange={(_, v) => setAlumnos(v)}
                  inputValue={texto}
                  onInputChange={(_, v, motivo) => motivo !== 'reset' && setTexto(v)}
                  filterOptions={(x) => x}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  getOptionLabel={(a) => nombreCompleto(a)}
                  noOptionsText={busqueda ? 'No hay alumnos con ese nombre.' : 'No hay alumnos activos.'}
                  loadingText="Buscando…"
                  renderOption={({ key, ...props }, a, { selected }) => (
                    <li key={key} {...props}>
                      <Checkbox checked={selected} sx={{ mr: 2 }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.875rem' }}>{nombreCompleto(a)}</Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                          {a.plan ? (a.plan.origen === 'generado' ? 'Plan automático' : `Plan actual: ${a.plan.nombre}`) : 'Sin plan'}
                        </Typography>
                      </Box>
                    </li>
                  )}
                  renderInput={(params) => <TextField {...params} label="Alumnos" placeholder="Buscar alumnos" />}
                />
              </>
            ) : (
              <>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>Alumno: {nombreCompleto(modo.alumno)}</Typography>
                <TextField select label="Plantilla" value={plantillaId} onChange={(e) => setPlantillaId(e.target.value)} disabled={plantillas.cargando} helperText={plantillas.error ?? ' '}>
                  {(plantillas.datos?.items ?? []).map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.nombre} · {etiquetaObjetivo(p.objetivo)} · {etiquetaNivel(p.nivel)} · {p.semanas} sem.
                    </MenuItem>
                  ))}
                </TextField>
              </>
            )}
            <TextField
              label="Fecha de inicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              helperText="Por defecto, el próximo lunes. La semana vigente se cuenta desde esta fecha."
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5, gap: 2 }}>
        {confirmando ? (
          <>
            <Button color="inherit" onClick={() => setConfirmando(false)} disabled={enviando}>
              Volver
            </Button>
            <Button variant="principal" onClick={() => void asignar()} disabled={enviando}>
              {enviando ? 'Asignando…' : 'Asignar'}
            </Button>
          </>
        ) : (
          <>
            <Button color="inherit" onClick={alCerrar}>
              Cancelar
            </Button>
            <Button variant="principal" disabled={!valido} onClick={() => setConfirmando(true)}>
              Continuar
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}
