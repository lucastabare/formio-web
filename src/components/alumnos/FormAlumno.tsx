'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { AccionesFormulario, CamposEnColumnas, TarjetaFormulario } from '@/components/comunes/Formulario'
import { Encabezado } from '@/components/layout/Encabezado'
import { CamposPersona } from '@/components/usuarios/DialogoEditarUsuario'
import { ModalPasswordTemporal, type DatosPasswordTemporal } from '@/components/usuarios/ModalPasswordTemporal'
import { SelectorProfe } from '@/components/usuarios/SelectorProfe'
import { cuerpoPersona, esquemaAltaAlumno, type DatosAltaAlumno } from '@/components/usuarios/esquemas'
import { cargarPlantillasParaSelector } from '@/components/plantillas/cargas'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { useCarga } from '@/hooks/useCarga'
import { useUsuario } from '@/redux'
import { api, detallesPorCampo } from '@/lib/cliente'
import { proximoLunes } from '@/lib/fechas'
import { etiquetaNivel, etiquetaObjetivo } from '@/lib/formato'
import { esAdmin } from '@/lib/roles'
import type { AltaUsuario } from '@/lib/tipos'

export const cuerpoAltaAlumno = (d: DatosAltaAlumno, admin: boolean) => ({
  ...cuerpoPersona(d),
  profeId: admin && d.profeId ? d.profeId : null,
  plantillaId: d.plantillaId || null,
  fechaInicio: d.plantillaId ? d.fechaInicio : null,
})

export function FormAlumno() {
  const router = useRouter()
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const [alta, setAlta] = useState<{ id: string; datos: DatosPasswordTemporal } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const plantillas = useCarga(cargarPlantillasParaSelector, [])
  const form = useForm<DatosAltaAlumno>({
    resolver: zodResolver(esquemaAltaAlumno),
    defaultValues: { nombre: '', apellido: '', email: '', telefono: '', profeId: '', plantillaId: '', fechaInicio: proximoLunes() },
  })
  const { control, handleSubmit, formState, watch, setError: errorCampo } = form
  const plantillaId = watch('plantillaId')
  useCambiosSinGuardar(formState.isDirty && !alta)

  const guardar = handleSubmit(async (datos) => {
    setError(null)
    if (admin && !datos.profeId) {
      errorCampo('profeId', { message: 'Elegí el profe a cargo.' })
      return
    }
    try {
      const r = await api.post<AltaUsuario>('/usuarios/alumnos', cuerpoAltaAlumno(datos, admin))
      setAlta({
        id: r.usuario.id,
        datos: { nombre: r.usuario.nombre, email: r.usuario.email, passwordTemporal: r.passwordTemporal, tipo: 'alumno', nuevo: true },
      })
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      Object.entries(campos).forEach(([c, m]) => errorCampo(c as keyof DatosAltaAlumno, { message: m }))
      if (general) setError(general)
    }
  })

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Nuevo alumno" migas={[{ etiqueta: 'Alumnos', href: '/alumnos' }, { etiqueta: 'Nuevo' }]} />
      <Box component="form" onSubmit={guardar} noValidate>
        <Stack spacing={4}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TarjetaFormulario titulo="Datos del alumno" descripcion="Le generamos una contraseña temporal para que entre a la app.">
            <CamposEnColumnas>
              <CamposPersona form={form} />
              {admin ? (
                <Controller
                  control={control}
                  name="profeId"
                  render={({ field, fieldState }) => (
                    <SelectorProfe
                      label="Profe a cargo"
                      required
                      valor={field.value}
                      alCambiar={field.onChange}
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              ) : null}
            </CamposEnColumnas>
          </TarjetaFormulario>
          <TarjetaFormulario titulo="Plan" descripcion="Opcional. Sin plantilla, el alumno sigue el plan automático hasta que le asignes uno.">
            <CamposEnColumnas>
              <Controller
                control={control}
                name="plantillaId"
                render={({ field }) => (
                  <TextField select label="Plantilla" value={field.value} onChange={field.onChange} disabled={plantillas.cargando} helperText={plantillas.error ?? ' '}>
                    <MenuItem value="">Sin plantilla por ahora</MenuItem>
                    {(plantillas.datos?.items ?? []).map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.nombre} · {etiquetaObjetivo(p.objetivo)} · {etiquetaNivel(p.nivel)} · {p.semanas} sem.
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                control={control}
                name="fechaInicio"
                render={({ field, fieldState }) => (
                  <TextField
                    label="Fecha de inicio"
                    type="date"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={!plantillaId}
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message ?? 'Por defecto, el próximo lunes'}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                )}
              />
            </CamposEnColumnas>
            <AccionesFormulario alCancelar={() => router.push('/alumnos')} textoGuardar="Crear alumno" guardando={formState.isSubmitting} />
          </TarjetaFormulario>
        </Stack>
      </Box>
      <ModalPasswordTemporal
        datos={alta?.datos ?? null}
        alCerrar={() => {
          if (alta) router.push(`/alumnos/${alta.id}`)
        }}
      />
    </Stack>
  )
}
