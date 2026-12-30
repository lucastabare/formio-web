'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded'
import FiberManualRecordRounded from '@mui/icons-material/FiberManualRecordRounded'
import VisibilityRounded from '@mui/icons-material/VisibilityRounded'
import { DialogoConfirmar } from '@/components/comunes/DialogoConfirmar'
import { colores } from '@/theme/tokens'

/** Barra fija abajo: estado, Vista previa, Descartar y Guardar (guarda el árbol completo). */
export function BarraGuardado({ sucio, nuevo, guardando, errores, alGuardar, alDescartar, alVistaPrevia }: {
  sucio: boolean
  nuevo?: boolean
  guardando: boolean
  errores: number
  alGuardar: () => void
  alDescartar: () => void
  alVistaPrevia: () => void
}) {
  const [confirmar, setConfirmar] = useState(false)
  const estado =
    errores > 0
      ? { icono: <ErrorOutlineRounded fontSize="small" />, texto: `${errores} ${errores === 1 ? 'campo para revisar' : 'campos para revisar'}`, color: 'error.main' }
      : sucio || nuevo
        ? { icono: <FiberManualRecordRounded sx={{ fontSize: 12 }} />, texto: 'Cambios sin guardar', color: 'warning.main' }
        : { icono: <CheckCircleRounded fontSize="small" />, texto: 'Todo guardado', color: 'success.main' }

  return (
    <Box
      role="region"
      aria-label="Guardado"
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar - 1,
        mx: { xs: -4, md: -6 },
        mb: { xs: -4, md: -6 },
        mt: 6,
        px: { xs: 4, md: 6 },
        py: 3,
        bgcolor: 'rgba(18, 18, 21, 0.95)',
        backdropFilter: 'blur(8px)',
        borderTop: `1px solid ${colores.borde}`,
      }}
    >
      <Stack direction="row" spacing={3} alignItems="center" useFlexGap flexWrap="wrap">
        <Stack direction="row" spacing={2} alignItems="center" sx={{ color: estado.color, flex: 1, minWidth: 160 }} aria-live="polite">
          {estado.icono}
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{estado.texto}</Typography>
        </Stack>
        <Button color="inherit" startIcon={<VisibilityRounded />} onClick={alVistaPrevia}>
          Vista previa
        </Button>
        <Button color="inherit" variant="outlined" disabled={!sucio || guardando} onClick={() => setConfirmar(true)}>
          Descartar
        </Button>
        <Button variant="principal" disabled={(!sucio && !nuevo) || guardando} onClick={alGuardar}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </Button>
      </Stack>
      <DialogoConfirmar
        abierto={confirmar}
        titulo="Descartar cambios"
        texto="Se pierden los cambios desde la última vez que guardaste."
        textoConfirmar="Descartar"
        peligro
        alConfirmar={() => {
          setConfirmar(false)
          alDescartar()
        }}
        alCerrar={() => setConfirmar(false)}
      />
    </Box>
  )
}
