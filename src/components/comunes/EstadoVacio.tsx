import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import InboxRounded from '@mui/icons-material/InboxRounded'

/** Empty state: ícono + una línea + acción principal opcional. */
export function EstadoVacio({ icono, texto, accion }: { icono?: ReactNode; texto: string; accion?: ReactNode }) {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={3} sx={{ py: 10, px: 4, textAlign: 'center', color: 'text.secondary' }}>
      <Stack sx={{ fontSize: 40, color: 'text.disabled', '& svg': { fontSize: 40 } }} aria-hidden>
        {icono ?? <InboxRounded />}
      </Stack>
      <Typography sx={{ color: 'text.secondary' }}>{texto}</Typography>
      {accion}
    </Stack>
  )
}
