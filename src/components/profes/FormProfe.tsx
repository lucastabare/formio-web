'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import { AccionesFormulario, CamposEnColumnas, TarjetaFormulario } from '@/components/comunes/Formulario'
import { Encabezado } from '@/components/layout/Encabezado'
import { CamposPersona } from '@/components/usuarios/DialogoEditarUsuario'
import { ModalPasswordTemporal, type DatosPasswordTemporal } from '@/components/usuarios/ModalPasswordTemporal'
import { cuerpoPersona, esquemaDatosPersona, type DatosPersona } from '@/components/usuarios/esquemas'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { api, detallesPorCampo } from '@/lib/cliente'
import type { AltaUsuario } from '@/lib/tipos'

/** Alta de profe (solo admin): mismo modal de contraseña temporal, con el mensaje que lleva el link de la web. */
export function FormProfe() {
  const router = useRouter()
  const [alta, setAlta] = useState<DatosPasswordTemporal | null>(null)
  const [error, setError] = useState<string | null>(null)
  const form = useForm<DatosPersona>({
    resolver: zodResolver(esquemaDatosPersona),
    defaultValues: { nombre: '', apellido: '', email: '', telefono: '' },
  })
  const { handleSubmit, formState, setError: errorCampo } = form
  useCambiosSinGuardar(formState.isDirty && !alta)

  const guardar = handleSubmit(async (datos) => {
    setError(null)
    try {
      const r = await api.post<AltaUsuario>('/usuarios/profes', cuerpoPersona(datos))
      setAlta({ nombre: r.usuario.nombre, email: r.usuario.email, passwordTemporal: r.passwordTemporal, tipo: 'profe', nuevo: true })
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      Object.entries(campos).forEach(([c, m]) => errorCampo(c as keyof DatosPersona, { message: m }))
      if (general) setError(general)
    }
  })

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Nuevo profe" migas={[{ etiqueta: 'Profes', href: '/profes' }, { etiqueta: 'Nuevo' }]} />
      <Box component="form" onSubmit={guardar} noValidate>
        <Stack spacing={4}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TarjetaFormulario titulo="Datos del profe" descripcion="Le generamos una contraseña temporal para que entre a la web.">
            <CamposEnColumnas>
              <CamposPersona form={form} />
            </CamposEnColumnas>
            <AccionesFormulario alCancelar={() => router.push('/profes')} textoGuardar="Crear profe" guardando={formState.isSubmitting} />
          </TarjetaFormulario>
        </Stack>
      </Box>
      <ModalPasswordTemporal datos={alta} alCerrar={() => router.push('/profes')} />
    </Stack>
  )
}
