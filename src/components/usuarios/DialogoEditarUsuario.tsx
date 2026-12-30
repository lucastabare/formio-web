'use client'

import { useForm, type FieldValues, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import { AccionesFormulario, CamposEnColumnas } from '@/components/comunes/Formulario'
import { api, detallesPorCampo } from '@/lib/cliente'
import { notificar } from '@/lib/notificar'
import type { Usuario } from '@/lib/tipos'
import { cuerpoPersona, esquemaDatosPersona, type DatosPersona } from './esquemas'

/** Nombre, apellido, email y teléfono para cualquier formulario que los incluya (alta o edición). */
export function CamposPersona<T extends FieldValues & DatosPersona>({ form }: { form: UseFormReturn<T> }) {
  const { register, formState } = form as unknown as UseFormReturn<DatosPersona>
  const errores = formState.errors
  return (
    <>
      <TextField label="Nombre" required {...register('nombre')} error={Boolean(errores.nombre)} helperText={errores.nombre?.message} />
      <TextField label="Apellido" required {...register('apellido')} error={Boolean(errores.apellido)} helperText={errores.apellido?.message} />
      <TextField label="Email" type="email" required {...register('email')} error={Boolean(errores.email)} helperText={errores.email?.message} />
      <TextField
        label="Teléfono"
        type="tel"
        {...register('telefono')}
        error={Boolean(errores.telefono)}
        helperText={errores.telefono?.message ?? 'Opcional'}
      />
    </>
  )
}

export function DialogoEditarUsuario({ usuario, alCerrar, alGuardar }: { usuario: Usuario | null; alCerrar: () => void; alGuardar: (u: Usuario) => void }) {
  return usuario ? <Formulario usuario={usuario} alCerrar={alCerrar} alGuardar={alGuardar} /> : null
}

function Formulario({ usuario, alCerrar, alGuardar }: { usuario: Usuario; alCerrar: () => void; alGuardar: (u: Usuario) => void }) {
  const form = useForm<DatosPersona>({
    resolver: zodResolver(esquemaDatosPersona),
    defaultValues: { nombre: usuario.nombre, apellido: usuario.apellido, email: usuario.email, telefono: usuario.telefono ?? '' },
  })

  const guardar = form.handleSubmit(async (datos) => {
    try {
      const actualizado = await api.put<Usuario>(`/usuarios/${usuario.id}`, cuerpoPersona(datos))
      notificar.exito('Datos guardados.')
      alGuardar(actualizado)
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      Object.entries(campos).forEach(([c, m]) => form.setError(c as keyof DatosPersona, { message: m }))
      if (general) notificar.error(general)
    }
  })

  return (
    <Dialog open onClose={form.formState.isSubmitting ? undefined : alCerrar} maxWidth="md" fullWidth aria-labelledby="editar-usuario-titulo">
      <DialogTitle id="editar-usuario-titulo">Editar datos</DialogTitle>
      <DialogContent>
        <Box component="form" onSubmit={guardar} noValidate sx={{ pt: 2 }}>
          <CamposEnColumnas columnas={2}>
            <CamposPersona form={form} />
          </CamposEnColumnas>
          <AccionesFormulario alCancelar={alCerrar} guardando={form.formState.isSubmitting} deshabilitado={!form.formState.isDirty} />
        </Box>
      </DialogContent>
    </Dialog>
  )
}
