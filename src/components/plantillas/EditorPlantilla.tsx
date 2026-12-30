'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import { CampoAncho, CamposEnColumnas } from '@/components/comunes/Formulario'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { Encabezado } from '@/components/layout/Encabezado'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { useCarga } from '@/hooks/useCarga'
import { useUsuario } from '@/redux'
import { aApi, aVista, desdeApi, rutinaVacia, nuevaClave, type Errores, type SemanaEditor } from '@/lib/arbol'
import { api } from '@/lib/cliente'
import { NIVELES, OBJETIVOS } from '@/lib/formato'
import { mensajeDeError, notificar } from '@/lib/notificar'
import { esAdmin } from '@/lib/roles'
import type { NivelPlantilla, ObjetivoPlantilla, Plantilla } from '@/lib/tipos'
import { BarraGuardado } from './editor/BarraGuardado'
import { EditorArbol } from './editor/EditorArbol'
import { useEditor } from './editor/useEditor'
import { VistaPrevia } from './editor/VistaPrevia'

export interface DatosPlantilla {
  nombre: string
  descripcion: string
  objetivo: ObjetivoPlantilla
  nivel: NivelPlantilla
  global: boolean
}

/** Mismas reglas que ReglasPlantilla (nombre 2–100, descripción hasta 1000). */
export function validarDatosPlantilla(d: DatosPlantilla): Errores {
  const errores: Errores = {}
  const nombre = d.nombre.trim()
  if (!nombre) errores.nombre = 'Completá el nombre.'
  else if (nombre.length < 2 || nombre.length > 100) errores.nombre = 'El nombre tiene que tener entre 2 y 100 caracteres.'
  if (d.descripcion.length > 1000) errores.descripcion = 'La descripción puede tener hasta 1000 caracteres.'
  return errores
}

export const cuerpoPlantilla = (d: DatosPlantilla, semanas: SemanaEditor[], admin: boolean) => ({
  nombre: d.nombre.trim(),
  descripcion: d.descripcion.trim() || null,
  objetivo: d.objetivo,
  nivel: d.nivel,
  global: admin ? d.global : null,
  propietarioId: null,
  semanas: aApi(semanas),
})

const semanasNuevas = (): SemanaEditor[] => [{ clave: nuevaClave('s'), rutinas: [rutinaVacia('A')] }]

export function EditorPlantilla({ id }: { id?: string }) {
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const carga = useCarga(() => (id ? api.get<Plantilla>(`/plantillas/${id}`) : Promise.resolve(null)), [id])
  if (id && carga.error) return <ErrorCarga mensaje={carga.error} alReintentar={carga.recargar} />
  if (id && (carga.cargando || !carga.datos)) {
    return (
      <Stack spacing={3}>
        <Skeleton variant="rounded" height={160} />
        <Skeleton variant="rounded" height={48} />
        <Skeleton variant="rounded" height={320} />
      </Stack>
    )
  }
  const p = carga.datos
  return (
    <Editor
      key={p?.id ?? 'nueva'}
      plantilla={p}
      admin={admin}
      inicial={{
        datos: { nombre: p?.nombre ?? '', descripcion: p?.descripcion ?? '', objetivo: p?.objetivo ?? 'general', nivel: p?.nivel ?? 'principiante', global: p ? p.global : admin },
        semanas: p ? desdeApi(p.semanas) : semanasNuevas(),
      }}
    />
  )
}

function Editor({ plantilla, admin, inicial }: { plantilla: Plantilla | null; admin: boolean; inicial: { datos: DatosPlantilla; semanas: SemanaEditor[] } }) {
  const router = useRouter()
  const editor = useEditor(inicial, validarDatosPlantilla)
  const [guardando, setGuardando] = useState(false)
  const [duplicando, setDuplicando] = useState(false)
  const [vista, setVista] = useState(false)
  const soloLectura = Boolean(plantilla && !plantilla.editable)
  useCambiosSinGuardar(editor.sucio && !guardando)
  const { datos, setDatos, errores } = editor

  const guardar = async () => {
    if (!editor.validarParaGuardar()) {
      notificar.error('Revisá los campos marcados antes de guardar.')
      return
    }
    setGuardando(true)
    try {
      const cuerpo = cuerpoPlantilla(datos, editor.semanas, admin)
      const r = plantilla ? await api.put<Plantilla>(`/plantillas/${plantilla.id}`, cuerpo) : await api.post<Plantilla>('/plantillas', cuerpo)
      editor.guardado({ datos: { nombre: r.nombre, descripcion: r.descripcion ?? '', objetivo: r.objetivo, nivel: r.nivel, global: r.global }, semanas: desdeApi(r.semanas) })
      notificar.exito(plantilla ? 'Plantilla guardada.' : 'Plantilla creada.')
      if (!plantilla) router.replace(`/plantillas/${r.id}`)
    } catch (e) {
      const general = editor.aplicarErrorServidor(e)
      notificar.error(general ?? 'Revisá los campos marcados.')
    } finally {
      setGuardando(false)
    }
  }

  const duplicar = async () => {
    if (!plantilla) return
    setDuplicando(true)
    try {
      const r = await api.post<Plantilla>(`/plantillas/${plantilla.id}/duplicar`, { nombre: null })
      notificar.exito('Copia creada: ya la podés editar.')
      router.push(`/plantillas/${r.id}`)
    } catch (e) {
      notificar.error(mensajeDeError(e))
    } finally {
      setDuplicando(false)
    }
  }

  const titulo = plantilla ? datos.nombre || plantilla.nombre : 'Nueva plantilla'
  return (
    <Stack spacing={4}>
      <Encabezado titulo={titulo} migas={[{ etiqueta: 'Plantillas', href: '/plantillas' }, { etiqueta: plantilla ? plantilla.nombre : 'Nueva' }]} />
      {soloLectura ? (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" startIcon={<ContentCopyRounded />} onClick={() => void duplicar()} disabled={duplicando}>
              Duplicar para editar
            </Button>
          }
        >
          {plantilla?.global ? 'Es una plantilla global: la ves y la asignás, pero la edita el admin.' : 'No podés editar esta plantilla.'}
        </Alert>
      ) : plantilla && plantilla.asignacionesActivas > 0 ? (
        <Alert severity="info">
          {plantilla.asignacionesActivas === 1 ? 'Un alumno tiene' : `${plantilla.asignacionesActivas} alumnos tienen`} esta plantilla asignada. Sus planes son una copia: lo que cambies acá no les cambia el plan.
        </Alert>
      ) : null}
      <Card>
        <CardContent sx={{ p: { xs: 4, md: 6 } }}>
          <CamposEnColumnas>
            <TextField
              label="Nombre"
              required
              value={datos.nombre}
              onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
              error={Boolean(errores.nombre)}
              helperText={errores.nombre}
              disabled={soloLectura}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextField select label="Objetivo" value={datos.objetivo} onChange={(e) => setDatos({ ...datos, objetivo: e.target.value as ObjetivoPlantilla })} disabled={soloLectura}>
              {OBJETIVOS.map((o) => (
                <MenuItem key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Nivel" value={datos.nivel} onChange={(e) => setDatos({ ...datos, nivel: e.target.value as NivelPlantilla })} disabled={soloLectura}>
              {NIVELES.map((o) => (
                <MenuItem key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </MenuItem>
              ))}
            </TextField>
            <CampoAncho>
              <TextField
                label="Descripción"
                multiline
                minRows={2}
                fullWidth
                value={datos.descripcion}
                onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })}
                error={Boolean(errores.descripcion)}
                helperText={errores.descripcion ?? 'Opcional. Para quién es y cómo progresa.'}
                disabled={soloLectura}
                slotProps={{ htmlInput: { maxLength: 1000 } }}
              />
            </CampoAncho>
            {admin && !soloLectura ? (
              <CampoAncho>
                <FormControlLabel
                  control={<Switch checked={datos.global} onChange={(e) => setDatos({ ...datos, global: e.target.checked })} />}
                  label="Global: la ven y la asignan todos los profes"
                />
              </CampoAncho>
            ) : null}
          </CamposEnColumnas>
        </CardContent>
      </Card>

      <EditorArbol
        semanas={editor.semanas}
        alCambiar={editor.setSemanas}
        errores={errores}
        soloLectura={soloLectura}
        semanaActiva={editor.semanaActiva}
        alCambiarSemana={editor.setSemanaActiva}
      />

      {soloLectura ? null : (
        <BarraGuardado
          sucio={editor.sucio}
          nuevo={!plantilla}
          guardando={guardando}
          errores={editor.cantidadErrores}
          alGuardar={() => void guardar()}
          alDescartar={editor.descartar}
          alVistaPrevia={() => setVista(true)}
        />
      )}
      <VistaPrevia abierta={vista} semanas={aVista(editor.semanas)} inicial={editor.semanaActiva} nombre={datos.nombre} alCerrar={() => setVista(false)} />
    </Stack>
  )
}
