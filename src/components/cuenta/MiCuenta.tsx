'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { z } from 'zod'
import { FormCambioPassword } from '@/components/auth/FormCambioPassword'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { AccionesFormulario, CamposEnColumnas, TarjetaFormulario } from '@/components/comunes/Formulario'
import { Encabezado } from '@/components/layout/Encabezado'
import { esquemaDatosPersona } from '@/components/usuarios/esquemas'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { useCarga } from '@/hooks/useCarga'
import { useAppDispatch } from '@/redux'
import { auth, detallesPorCampo, type Yo } from '@/lib/cliente'
import { notificar } from '@/lib/notificar'

/** La API deja editar nombre, apellido y teléfono; el email no cambia desde acá (PUT /api/auth/yo). */
export const esquemaMiCuenta = esquemaDatosPersona.pick({ nombre: true, apellido: true, telefono: true })
export type DatosMiCuenta = z.infer<typeof esquemaMiCuenta>

const NOMBRE_ROL: Record<string, string> = { admin: 'Admin', profe: 'Profe', alumno: 'Alumno' }

export function MiCuenta() {
  const { datos, cargando, error, recargar, setDatos } = useCarga(auth.yo, [])

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Mi cuenta" />
      {error ? (
        <ErrorCarga mensaje={error} alReintentar={recargar} />
      ) : cargando || !datos ? (
        <Skeleton variant="rounded" height={240} />
      ) : (
        <DatosPropios yo={datos} alGuardar={setDatos} />
      )}
      <TarjetaFormulario titulo="Contraseña" descripcion="Mínimo 8 caracteres, con al menos una letra y un número.">
        <Box sx={{ maxWidth: { md: 480 } }}>
          <FormCambioPassword alTerminar={() => notificar.exito('Cambiaste tu contraseña.')} />
        </Box>
      </TarjetaFormulario>
    </Stack>
  )
}

function DatosPropios({ yo, alGuardar }: { yo: Yo; alGuardar: (yo: Yo) => void }) {
  const dispatch = useAppDispatch()
  const [error, setError] = useState<string | null>(null)
  const valores = (y: Yo): DatosMiCuenta => ({ nombre: y.usuario.nombre, apellido: y.usuario.apellido, telefono: y.usuario.telefono ?? '' })
  const form = useForm<DatosMiCuenta>({ resolver: zodResolver(esquemaMiCuenta), defaultValues: valores(yo) })
  const { register, handleSubmit, formState, reset, setError: errorCampo } = form
  useCambiosSinGuardar(formState.isDirty)
  useEffect(() => reset(valores(yo)), [yo, reset])

  const guardar = handleSubmit(async (d) => {
    setError(null)
    try {
      const actualizado = await auth.actualizarYo({ nombre: d.nombre.trim(), apellido: d.apellido.trim(), telefono: d.telefono.trim() || null })
      dispatch.sesion.actualizarDatos({ nombre: actualizado.usuario.nombre, apellido: actualizado.usuario.apellido })
      alGuardar(actualizado)
      notificar.exito('Datos guardados.')
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      Object.entries(campos).forEach(([c, m]) => errorCampo(c as keyof DatosMiCuenta, { message: m }))
      if (general) setError(general)
    }
  })

  return (
    <Box component="form" onSubmit={guardar} noValidate>
      <TarjetaFormulario titulo="Mis datos">
        <Stack spacing={4}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Stack direction="row" spacing={2} aria-label="Roles">
            {yo.roles.map((r) => (
              <Chip key={r} label={NOMBRE_ROL[r] ?? r} size="small" variant="outlined" />
            ))}
          </Stack>
          <CamposEnColumnas>
            <TextField label="Nombre" required {...register('nombre')} error={Boolean(formState.errors.nombre)} helperText={formState.errors.nombre?.message} />
            <TextField label="Apellido" required {...register('apellido')} error={Boolean(formState.errors.apellido)} helperText={formState.errors.apellido?.message} />
            <TextField label="Email" value={yo.usuario.email} disabled helperText="Para cambiarlo, pedíselo a un administrador." />
            <TextField
              label="Teléfono"
              type="tel"
              {...register('telefono')}
              error={Boolean(formState.errors.telefono)}
              helperText={formState.errors.telefono?.message ?? 'Opcional'}
            />
          </CamposEnColumnas>
        </Stack>
        <AccionesFormulario alCancelar={() => reset(valores(yo))} textoGuardar="Guardar" guardando={formState.isSubmitting} deshabilitado={!formState.isDirty} />
      </TarjetaFormulario>
    </Box>
  )
}
