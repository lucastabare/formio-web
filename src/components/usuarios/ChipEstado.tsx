import Chip from '@mui/material/Chip'

export function ChipEstado({ activo }: { activo: boolean }) {
  return (
    <Chip
      size="small"
      label={activo ? 'Activo' : 'Inactivo'}
      color={activo ? 'success' : 'default'}
      variant="outlined"
      sx={{ fontWeight: 600 }}
    />
  )
}
