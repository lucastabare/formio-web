'use client'

import TextField, { type TextFieldProps } from '@mui/material/TextField'

/** Campo numérico compacto: vacío → null. Los números en JetBrains Mono. */
export function CampoNumero({ valor, alCambiar, ancho = 72, error, ...props }: {
  valor: number | null
  alCambiar: (v: number | null) => void
  ancho?: number
  error?: string
} & Omit<TextFieldProps, 'value' | 'onChange' | 'error'>) {
  return (
    <TextField
      size="small"
      type="number"
      value={valor ?? ''}
      onChange={(e) => {
        const texto = e.target.value
        alCambiar(texto === '' ? null : Math.trunc(Number(texto)))
      }}
      error={Boolean(error)}
      title={error}
      slotProps={{
        htmlInput: { inputMode: 'numeric', style: { fontFamily: 'var(--fuente-numeros)', textAlign: 'center' }, 'aria-invalid': Boolean(error) || undefined },
      }}
      sx={{ width: ancho, '& input': { px: 1, py: 2 } }}
      {...props}
    />
  )
}
