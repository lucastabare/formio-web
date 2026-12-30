'use client'

import { useState } from 'react'
import Link from 'next/link'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import AssignmentRounded from '@mui/icons-material/AssignmentRounded'
import { CamposEnColumnas } from '@/components/comunes/Formulario'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { Encabezado } from '@/components/layout/Encabezado'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { useCarga } from '@/hooks/useCarga'
import { aApi, aVista, desdeApi, type Errores } from '@/lib/arbol'
import { api, ErrorApi } from '@/lib/cliente'
import { nombreCompleto } from '@/lib/formato'
import { notificar } from '@/lib/notificar'
import type { PlanAlumno, Usuario } from '@/lib/tipos'
import { BarraGuardado } from './editor/BarraGuardado'
import { EditorArbol } from './editor/EditorArbol'
import { useEditor } from './editor/useEditor'
import { VistaPrevia } from './editor/VistaPrevia'

interface DatosPlan {
  nombre: string
  fechaInicio: string
}

const validarDatosPlan = (d: DatosPlan): Errores => {
  const errores: Errores = {}
  if (d.nombre.trim().length > 100) errores.nombre = 'Hasta 100 caracteres.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fechaInicio)) errores.fechaInicio = 'Elegí la fecha de inicio.'
  return errores
}

/** Edita el plan de un alumno puntual con el mismo editor de plantillas, sin tocar la plantilla. */
export function EditorPlanAlumno({ alumnoId }: { alumnoId: string }) {
  const alumno = useCarga(() => api.get<Usuario>(`/usuarios/${alumnoId}`), [alumnoId])
  const plan = useCarga(
    () =>
      api.get<PlanAlumno>(`/alumnos/${alumnoId}/plan`).catch((e: unknown) => {
        if (e instanceof ErrorApi && e.status === 404) return null
        throw e
      }),
    [alumnoId],
  )
  const nombre = alumno.datos ? nombreCompleto(alumno.datos) : 'Alumno'
  const migas = [
    { etiqueta: 'Alumnos', href: '/alumnos' },
    { etiqueta: nombre, href: `/alumnos/${alumnoId}?tab=plan` },
    { etiqueta: 'Plan' },
  ]

  if (plan.error || alumno.error) return <ErrorCarga mensaje={plan.error ?? alumno.error ?? undefined} alReintentar={() => (plan.recargar(), alumno.recargar())} />
  if (plan.cargando || alumno.cargando) return <Skeleton variant="rounded" height={420} />
  if (!plan.datos) {
    return (
      <Card>
        <Encabezado titulo={`Plan de ${nombre}`} migas={migas} />
        <EstadoVacio
          icono={<AssignmentRounded />}
          texto="Este alumno todavía no tiene plan. Asignale una plantilla desde su ficha."
          accion={
            <Button component={Link} href={`/alumnos/${alumnoId}?tab=plan`} variant="principal">
              Ir a la ficha
            </Button>
          }
        />
      </Card>
    )
  }
  return <Editor key={plan.datos.id} alumnoId={alumnoId} plan={plan.datos} nombreAlumno={nombre} migas={migas} />
}

function Editor({ alumnoId, plan, nombreAlumno, migas }: { alumnoId: string; plan: PlanAlumno; nombreAlumno: string; migas: { etiqueta: string; href?: string }[] }) {
  const generado = plan.origen === 'generado'
  const editor = useEditor<DatosPlan>(
    { datos: { nombre: generado ? 'Plan personalizado' : plan.nombre, fechaInicio: plan.fechaInicio }, semanas: desdeApi(plan.semanas) },
    validarDatosPlan,
  )
  const [guardando, setGuardando] = useState(false)
  const [vista, setVista] = useState(false)
  const [actual, setActual] = useState(plan)
  useCambiosSinGuardar(editor.sucio && !guardando)
  const { datos, setDatos, errores } = editor

  const guardar = async () => {
    if (!editor.validarParaGuardar()) {
      notificar.error('Revisá los campos marcados antes de guardar.')
      return
    }
    setGuardando(true)
    try {
      const r = await api.put<PlanAlumno>(`/alumnos/${alumnoId}/plan`, { nombre: datos.nombre.trim() || null, fechaInicio: datos.fechaInicio, semanas: aApi(editor.semanas) })
      setActual(r)
      editor.guardado({ datos: { nombre: r.nombre, fechaInicio: r.fechaInicio }, semanas: desdeApi(r.semanas) })
      notificar.exito(`Plan de ${nombreAlumno} guardado.`)
    } catch (e) {
      notificar.error(editor.aplicarErrorServidor(e) ?? 'Revisá los campos marcados.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Stack spacing={4}>
      <Encabezado titulo={`Plan de ${nombreAlumno}`} migas={migas} />
      {actual.origen === 'generado' ? (
        <Alert severity="info">Es el plan automático. Al guardar se convierte en un plan personalizado para este alumno (el automático queda en su historial).</Alert>
      ) : (
        <Alert severity="info">Los cambios son solo para este alumno: la plantilla original no cambia.</Alert>
      )}
      <Card>
        <CardContent sx={{ p: { xs: 4, md: 6 } }}>
          <CamposEnColumnas>
            <TextField label="Nombre del plan" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} error={Boolean(errores.nombre)} helperText={errores.nombre} slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField
              label="Fecha de inicio"
              type="date"
              value={datos.fechaInicio}
              onChange={(e) => setDatos({ ...datos, fechaInicio: e.target.value })}
              error={Boolean(errores.fechaInicio)}
              helperText={errores.fechaInicio ?? `Semana vigente: ${actual.semanaVigente}${actual.cantidadSemanas ? ` de ${actual.cantidadSemanas}` : ''}`}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </CamposEnColumnas>
        </CardContent>
      </Card>
      <EditorArbol semanas={editor.semanas} alCambiar={editor.setSemanas} errores={errores} semanaActiva={editor.semanaActiva} alCambiarSemana={editor.setSemanaActiva} />
      <BarraGuardado
        sucio={editor.sucio || actual.origen === 'generado'}
        guardando={guardando}
        errores={editor.cantidadErrores}
        alGuardar={() => void guardar()}
        alDescartar={editor.descartar}
        alVistaPrevia={() => setVista(true)}
      />
      <VistaPrevia abierta={vista} semanas={aVista(editor.semanas)} inicial={editor.semanaActiva} nombre={datos.nombre} alCerrar={() => setVista(false)} />
    </Stack>
  )
}
