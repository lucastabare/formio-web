'use client'

import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import { suscribirAvisos, type Aviso } from '@/lib/notificar'

/** Muestra los avisos de notificar.* de a uno, en orden. */
export function Toasts() {
  const [cola, setCola] = useState<Aviso[]>([])
  const [abierto, setAbierto] = useState(false)
  const actual = cola[0]

  useEffect(
    () =>
      suscribirAvisos((aviso) => {
        setCola((c) => [...c, aviso])
        setAbierto(true)
      }),
    [],
  )

  return (
    <Snackbar
      key={actual?.id}
      open={abierto && Boolean(actual)}
      autoHideDuration={actual?.tipo === 'error' ? 6000 : 3500}
      onClose={(_, motivo) => motivo !== 'clickaway' && setAbierto(false)}
      TransitionProps={{
        onExited: () => {
          setCola((c) => c.slice(1))
          setAbierto(true)
        },
      }}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      {actual ? (
        <Alert severity={actual.tipo} variant="filled" onClose={() => setAbierto(false)} sx={{ minWidth: 280 }}>
          {actual.texto}
        </Alert>
      ) : undefined}
    </Snackbar>
  )
}
