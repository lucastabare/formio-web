import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded'
import RefreshRounded from '@mui/icons-material/RefreshRounded'

export function ErrorCarga({ mensaje, alReintentar }: { mensaje?: string; alReintentar: () => void }) {
  return (
    <Stack role="alert" alignItems="center" spacing={3} sx={{ py: 10, px: 4, textAlign: 'center' }}>
      <ErrorOutlineRounded sx={{ fontSize: 40, color: 'error.main' }} aria-hidden />
      <Typography>{mensaje ?? 'No se pudo cargar la información.'}</Typography>
      <Button variant="outlined" color="inherit" startIcon={<RefreshRounded />} onClick={alReintentar}>
        Reintentar
      </Button>
    </Stack>
  )
}
