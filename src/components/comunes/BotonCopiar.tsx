'use client'

import Button, { type ButtonProps } from '@mui/material/Button'
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded'
import { notificar } from '@/lib/notificar'

export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}

export function BotonCopiar({ texto, etiqueta = 'Copiar', avisoOk = 'Copiado.', ...props }: { texto: string; etiqueta?: string; avisoOk?: string } & ButtonProps) {
  return (
    <Button
      variant="outlined"
      color="inherit"
      startIcon={<ContentCopyRounded />}
      onClick={async () => {
        if (await copiarTexto(texto)) notificar.exito(avisoOk)
        else notificar.error('No se pudo copiar. Seleccioná el texto y copialo a mano.')
      }}
      {...props}
    >
      {etiqueta}
    </Button>
  )
}
