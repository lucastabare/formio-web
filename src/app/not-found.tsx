import Link from 'next/link'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export default function NoEncontrado() {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={4} sx={{ minHeight: '100vh', p: 6, textAlign: 'center' }}>
      <Typography variant="h3" component="h1">
        No encontramos esta página
      </Typography>
      <Typography sx={{ color: 'text.secondary' }}>Puede que el link esté mal o que ya no exista.</Typography>
      <Button component={Link} href="/" variant="principal">
        Ir al dashboard
      </Button>
    </Stack>
  )
}
