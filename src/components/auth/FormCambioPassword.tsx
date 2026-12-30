'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded'
import { CampoPassword } from '@/components/comunes/CampoPassword'
import { auth, detallesPorCampo } from '@/lib/cliente'
import { REGLAS_PASSWORD, esquemaCambioPassword, type CambioPassword } from '@/lib/password'
import { colores } from '@/theme/tokens'

export function ReglasPassword({ valor }: { valor: string }) {
  return (
    <Box component="ul" aria-label="Requisitos de la contraseña" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
      {REGLAS_PASSWORD.map((regla) => {
        const cumple = regla.cumple(valor)
        return (
          <Stack component="li" key={regla.id} direction="row" spacing={2} alignItems="center" data-cumple={cumple}>
            {cumple ? (
              <CheckCircleRounded sx={{ fontSize: 18, color: colores.exito }} aria-hidden />
            ) : (
              <RadioButtonUncheckedRounded sx={{ fontSize: 18, color: 'text.disabled' }} aria-hidden />
            )}
            <Typography sx={{ fontSize: '0.8125rem', color: cumple ? 'text.primary' : 'text.secondary' }}>
              {regla.texto}
              <Box component="span" sx={visualmenteOculto}>
                {cumple ? ' (cumplido)' : ' (pendiente)'}
              </Box>
            </Typography>
          </Stack>
        )
      })}
    </Box>
  )
}

const visualmenteOculto = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' } as const

/**
 * Cambio de contraseña: obligatorio con una temporal (/cambiar-password) o voluntario desde Mi cuenta.
 * La API devuelve tokens nuevos y el BFF los guarda.
 */
export function FormCambioPassword({ alTerminar, textoBoton = 'Cambiar contraseña' }: { alTerminar: () => void; textoBoton?: string }) {
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, watch, formState, setError: errorCampo, reset } = useForm<CambioPassword>({
    resolver: zodResolver(esquemaCambioPassword),
    defaultValues: { passwordActual: '', passwordNueva: '', confirmacion: '' },
  })
  const nueva = watch('passwordNueva')

  const enviar = handleSubmit(async (datos) => {
    setError(null)
    try {
      await auth.cambiarPassword(datos.passwordActual, datos.passwordNueva)
      reset()
      alTerminar()
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      for (const [campo, mensaje] of Object.entries(campos)) {
        if (campo === 'passwordActual' || campo === 'passwordNueva') errorCampo(campo, { message: mensaje })
      }
      if (general) setError(general)
    }
  })

  return (
    <Stack component="form" spacing={4} onSubmit={enviar} noValidate>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <CampoPassword
        label="Contraseña actual o temporal"
        autoComplete="current-password"
        fullWidth
        {...register('passwordActual')}
        error={Boolean(formState.errors.passwordActual)}
        helperText={formState.errors.passwordActual?.message}
      />
      <CampoPassword
        label="Contraseña nueva"
        autoComplete="new-password"
        fullWidth
        {...register('passwordNueva')}
        error={Boolean(formState.errors.passwordNueva)}
        helperText={formState.errors.passwordNueva?.message}
      />
      <ReglasPassword valor={nueva} />
      <CampoPassword
        label="Repetí la contraseña nueva"
        autoComplete="new-password"
        fullWidth
        {...register('confirmacion')}
        error={Boolean(formState.errors.confirmacion)}
        helperText={formState.errors.confirmacion?.message}
      />
      <Stack direction="row" justifyContent="flex-end">
        <Button type="submit" variant="principal" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? 'Guardando…' : textoBoton}
        </Button>
      </Stack>
    </Stack>
  )
}
