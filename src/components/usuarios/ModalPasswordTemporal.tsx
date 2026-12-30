'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { BotonCopiar } from '@/components/comunes/BotonCopiar'
import { mensajeAlumno, mensajeProfe } from '@/lib/mensajes'
import { colores } from '@/theme/tokens'

export interface DatosPasswordTemporal {
  nombre: string
  email: string
  passwordTemporal: string
  tipo: 'alumno' | 'profe'
  /** true en un alta; false al resetear la contraseña. */
  nuevo: boolean
}

/**
 * Muestra la contraseña temporal UNA sola vez (la API no la vuelve a dar), con botón copiar y el mensaje listo para
 * mandar por WhatsApp. Se cierra solo con el botón: no con Escape ni tocando afuera, para no perderla sin querer.
 */
export function ModalPasswordTemporal({ datos, alCerrar }: { datos: DatosPasswordTemporal | null; alCerrar: () => void }) {
  if (!datos) return null
  const acceso = { nombre: datos.nombre, email: datos.email, temporal: datos.passwordTemporal }
  const mensaje = datos.tipo === 'alumno' ? mensajeAlumno(acceso) : mensajeProfe(acceso)

  return (
    <Dialog open maxWidth="sm" fullWidth aria-labelledby="modal-password-titulo" disableEscapeKeyDown>
      <DialogTitle id="modal-password-titulo">
        {datos.nuevo ? `${datos.tipo === 'alumno' ? 'Alumno' : 'Profe'} creado` : 'Contraseña reseteada'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={5}>
          <Alert severity="warning">Esta contraseña se muestra una sola vez. Copiala o mandá el mensaje antes de cerrar.</Alert>
          <Box>
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 2 }}>Contraseña temporal de {datos.email}</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
              <Typography
                variant="numero"
                component="output"
                aria-label="Contraseña temporal"
                sx={{
                  flex: 1,
                  fontSize: '1.375rem',
                  fontWeight: 700,
                  letterSpacing: 2,
                  px: 4,
                  py: 3,
                  borderRadius: 1.5,
                  bgcolor: colores.superficie,
                  border: `1px solid ${colores.borde}`,
                  userSelect: 'all',
                }}
              >
                {datos.passwordTemporal}
              </Typography>
              <BotonCopiar texto={datos.passwordTemporal} etiqueta="Copiar contraseña" avisoOk="Contraseña copiada." />
            </Stack>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 2 }}>Mensaje para WhatsApp</Typography>
            <Typography
              data-testid="mensaje-whatsapp"
              sx={{ p: 4, borderRadius: 1.5, bgcolor: colores.superficie, border: `1px solid ${colores.borde}`, fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}
            >
              {mensaje}
            </Typography>
            <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
              <BotonCopiar texto={mensaje} etiqueta="Copiar mensaje" avisoOk="Mensaje copiado." />
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5 }}>
        <Button variant="principal" onClick={alCerrar}>
          Listo, ya lo guardé
        </Button>
      </DialogActions>
    </Dialog>
  )
}
