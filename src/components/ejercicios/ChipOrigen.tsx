import Chip from '@mui/material/Chip'
import { etiquetaOrigen } from '@/lib/formato'
import type { OrigenEjercicio } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

const COLOR: Record<OrigenEjercicio, string> = { catalogo: colores.textoSecundario, global: colores.info, propio: pilares.entrenamiento }

export function ChipOrigen({ origen }: { origen: OrigenEjercicio }) {
  return <Chip size="small" variant="outlined" label={etiquetaOrigen(origen)} sx={{ borderColor: COLOR[origen], color: COLOR[origen], height: 22, fontSize: '0.6875rem' }} />
}
