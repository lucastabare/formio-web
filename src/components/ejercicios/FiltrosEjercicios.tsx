'use client'

import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { CampoBusqueda } from '@/components/comunes/CampoBusqueda'
import { FiltroChips } from '@/components/comunes/FiltroChips'
import { useCarga } from '@/hooks/useCarga'
import { api } from '@/lib/cliente'
import type { FiltrosEjercicios as Opciones, OrigenEjercicio } from '@/lib/tipos'
import type { FiltroEjercicios } from './useEjercicios'

export const cargarFiltros = () => api.get<Opciones>('/ejercicios/filtros')

/** Búsqueda (el debounce lo hace quien la usa), músculo, equipamiento y origen en chips. */
export function FiltrosEjercicios({ valor, alCambiar }: { valor: FiltroEjercicios; alCambiar: (f: FiltroEjercicios) => void }) {
  const { datos } = useCarga(cargarFiltros, [])
  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <CampoBusqueda valor={valor.buscar} alCambiar={(buscar) => alCambiar({ ...valor, buscar })} placeholder="Buscar ejercicios" sx={{ flex: 2, minWidth: 0 }} />
        <TextField
          select
          size="small"
          label="Músculo"
          value={datos ? valor.grupoMuscular : ''}
          onChange={(e) => alCambiar({ ...valor, grupoMuscular: e.target.value })}
          sx={{ flex: 1, minWidth: 160 }}
        >
          <MenuItem value="">Todos</MenuItem>
          {(datos?.gruposMusculares ?? []).map((o) => (
            <MenuItem key={o.valor} value={o.valor}>
              {o.etiqueta}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Equipamiento"
          value={datos ? valor.equipamiento : ''}
          onChange={(e) => alCambiar({ ...valor, equipamiento: e.target.value })}
          sx={{ flex: 1, minWidth: 160 }}
        >
          <MenuItem value="">Todos</MenuItem>
          {(datos?.equipamientos ?? []).map((o) => (
            <MenuItem key={o.valor} value={o.valor}>
              {o.etiqueta}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <FiltroChips<OrigenEjercicio | 'todos'>
        etiqueta="Origen"
        valor={valor.origen || 'todos'}
        alCambiar={(v) => alCambiar({ ...valor, origen: v === 'todos' ? '' : v })}
        opciones={[
          { valor: 'todos', etiqueta: 'Todos' },
          { valor: 'catalogo', etiqueta: 'Catálogo' },
          { valor: 'global', etiqueta: 'Global' },
          { valor: 'propio', etiqueta: 'Propio' },
        ]}
      />
    </Stack>
  )
}
