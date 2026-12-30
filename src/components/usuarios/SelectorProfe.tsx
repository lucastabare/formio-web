'use client'

import MenuItem from '@mui/material/MenuItem'
import TextField, { type TextFieldProps } from '@mui/material/TextField'
import { api } from '@/lib/cliente'
import { nombreCompleto } from '@/lib/formato'
import type { Paginado, Usuario } from '@/lib/tipos'
import { useCarga } from '@/hooks/useCarga'

export const cargarProfes = () => api.get<Paginado<Usuario>>('/usuarios', { rol: 'profe', estado: 'activo', tamanio: 100, orden: 'nombre' })

/** Select de profes activos (solo admin). */
export function SelectorProfe({ valor, alCambiar, conTodos, ...props }: {
  valor: string
  alCambiar: (id: string) => void
  conTodos?: boolean
} & Omit<TextFieldProps, 'value' | 'onChange' | 'select'>) {
  const { datos, cargando } = useCarga(cargarProfes, [])
  return (
    <TextField select value={cargando ? '' : valor} onChange={(e) => alCambiar(e.target.value)} disabled={cargando} {...props}>
      {conTodos ? <MenuItem value="">Todos los profes</MenuItem> : null}
      {(datos?.items ?? []).map((p) => (
        <MenuItem key={p.id} value={p.id}>
          {nombreCompleto(p)}
        </MenuItem>
      ))}
    </TextField>
  )
}
