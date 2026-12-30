'use client'

import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { auth, navegacion } from '@/lib/cliente'
import { notificar } from '@/lib/notificar'
import { FormCambioPassword } from './FormCambioPassword'

export function CambioPasswordObligatorio() {
  const salir = async () => {
    try {
      await auth.logout()
    } finally {
      navegacion.ir('/login')
    }
  }

  return (
    <Card sx={{ width: '100%' }}>
      <CardContent sx={{ p: { xs: 6, sm: 8 } }}>
        <Typography variant="h3" component="h1" sx={{ mb: 1 }}>
          Elegí tu contraseña
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 6 }}>
          Entraste con una contraseña temporal. Para seguir, cambiala por una propia.
        </Typography>
        <FormCambioPassword
          textoBoton="Guardar y entrar"
          alTerminar={() => {
            notificar.exito('Listo, ya cambiaste tu contraseña.')
            navegacion.ir('/')
          }}
        />
        <Button color="inherit" onClick={() => void salir()} sx={{ mt: 4 }}>
          Salir
        </Button>
      </CardContent>
    </Card>
  )
}
