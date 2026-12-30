'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { CampoPassword } from '@/components/comunes/CampoPassword'
import { auth, ErrorApi, navegacion } from '@/lib/cliente'
import { MENSAJE_SOLO_ALUMNO } from '@/lib/roles'

export const esquemaLogin = z.object({
  email: z.string().trim().min(1, 'Ingresá tu email.').email('Ingresá un email válido.'),
  password: z.string().min(1, 'Ingresá tu contraseña.'),
})

type DatosLogin = z.infer<typeof esquemaLogin>

export const MENSAJES_LOGIN: Record<string, string> = {
  'solo-alumno': MENSAJE_SOLO_ALUMNO,
  desactivado: 'Tu usuario está desactivado. Hablá con tu profe o con el administrador.',
  sesion: 'Tu sesión venció. Volvé a entrar.',
}

/** Solo rutas internas: evita redirigir a otro sitio con ?volver=. */
export const destinoSeguro = (volver: string | null | undefined) =>
  volver && volver.startsWith('/') && !volver.startsWith('//') && !volver.startsWith('/login') ? volver : '/'

function mensajeDeLogin(error: unknown): string {
  if (!(error instanceof ErrorApi)) return 'No se pudo iniciar sesión. Reintentá en un momento.'
  if (error.codigo === 'SOLO_ALUMNO') return MENSAJE_SOLO_ALUMNO
  if (error.codigo === 'USUARIO_DESACTIVADO') return MENSAJES_LOGIN.desactivado
  if (error.status === 429) return 'Demasiados intentos. Esperá unos minutos y volvé a probar.'
  if (error.status === 401 || error.codigo === 'CREDENCIALES_INVALIDAS') return 'El email o la contraseña no son correctos.'
  return error.message
}

export function FormLogin({ error: errorInicial, volver }: { error?: string; volver?: string }) {
  const [error, setError] = useState<string | null>(errorInicial ? (MENSAJES_LOGIN[errorInicial] ?? null) : null)
  const { register, handleSubmit, formState } = useForm<DatosLogin>({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { email: '', password: '' },
  })

  const enviar = handleSubmit(async (datos) => {
    setError(null)
    try {
      const respuesta = await auth.login(datos.email.trim(), datos.password)
      navegacion.ir(respuesta.debeCambiarPassword ? '/cambiar-password' : destinoSeguro(volver))
    } catch (e) {
      setError(mensajeDeLogin(e))
    }
  })

  return (
    <Card sx={{ width: '100%' }}>
      <CardContent sx={{ p: { xs: 6, sm: 8 } }}>
        <Typography variant="h3" component="h1" sx={{ mb: 1 }}>
          Ingresar
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 6 }}>Panel para profes y administradores.</Typography>
        <Stack component="form" spacing={4} onSubmit={enviar} noValidate>
          {error ? (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          ) : null}
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            autoFocus
            fullWidth
            {...register('email')}
            error={Boolean(formState.errors.email)}
            helperText={formState.errors.email?.message}
          />
          <CampoPassword
            label="Contraseña"
            autoComplete="current-password"
            fullWidth
            {...register('password')}
            error={Boolean(formState.errors.password)}
            helperText={formState.errors.password?.message}
          />
          <Button type="submit" variant="principal" size="large" fullWidth disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  )
}
