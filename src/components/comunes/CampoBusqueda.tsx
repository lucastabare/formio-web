'use client'

import InputAdornment from '@mui/material/InputAdornment'
import TextField, { type TextFieldProps } from '@mui/material/TextField'
import SearchRounded from '@mui/icons-material/SearchRounded'

export function CampoBusqueda({ valor, alCambiar, ...props }: { valor: string; alCambiar: (v: string) => void } & Omit<TextFieldProps, 'value' | 'onChange'>) {
  return (
    <TextField
      type="search"
      size="small"
      value={valor}
      onChange={(e) => alCambiar(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRounded fontSize="small" />
            </InputAdornment>
          ),
        },
        htmlInput: { 'aria-label': props.label ? undefined : (props.placeholder ?? 'Buscar') },
      }}
      {...props}
    />
  )
}
