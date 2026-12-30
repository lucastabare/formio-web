'use client'

import type { ReactNode } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

export interface DialogoConfirmarProps {
  abierto: boolean
  titulo: string
  texto: ReactNode
  textoConfirmar?: string
  peligro?: boolean
  cargando?: boolean
  alConfirmar: () => void
  alCerrar: () => void
}

/** Confirmación para acciones destructivas o irreversibles. */
export function DialogoConfirmar({ abierto, titulo, texto, textoConfirmar = 'Confirmar', peligro, cargando, alConfirmar, alCerrar }: DialogoConfirmarProps) {
  return (
    <Dialog open={abierto} onClose={cargando ? undefined : alCerrar} maxWidth="xs" fullWidth aria-labelledby="dialogo-confirmar-titulo">
      <DialogTitle id="dialogo-confirmar-titulo">{titulo}</DialogTitle>
      <DialogContent>
        {typeof texto === 'string' ? <Typography sx={{ color: 'text.secondary' }}>{texto}</Typography> : texto}
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5, gap: 2 }}>
        <Button color="inherit" onClick={alCerrar} disabled={cargando}>
          Cancelar
        </Button>
        <Button variant={peligro ? 'contained' : 'principal'} color={peligro ? 'error' : 'primary'} onClick={alConfirmar} disabled={cargando}>
          {textoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
