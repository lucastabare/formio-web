'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { TarjetaRutina } from '@/components/plantillas/VistaSemana'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import type { SemanaArbol } from '@/lib/tipos'
import { colores } from '@/theme/tokens'

/** La semana como la ve el alumno en la app (un ancho de celular), con selector de semana. */
export function VistaPrevia({ abierta, semanas, inicial, nombre, alCerrar }: { abierta: boolean; semanas: SemanaArbol[]; inicial: number; nombre: string; alCerrar: () => void }) {
  return (
    <Dialog open={abierta} onClose={alCerrar} maxWidth="sm" fullWidth aria-labelledby="vista-previa-titulo">
      {abierta ? <Contenido semanas={semanas} inicial={inicial} nombre={nombre} alCerrar={alCerrar} /> : null}
    </Dialog>
  )
}

function Contenido({ semanas, inicial, nombre, alCerrar }: { semanas: SemanaArbol[]; inicial: number; nombre: string; alCerrar: () => void }) {
  const [s, setS] = useState(Math.min(inicial, semanas.length - 1))
  const semana = semanas[s]
  return (
    <>
      <DialogTitle id="vista-previa-titulo">Vista previa</DialogTitle>
      <DialogContent>
        <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" sx={{ mb: 4 }} role="group" aria-label="Semana a ver">
          {semanas.map((x, i) => (
            <Chip key={x.numero} label={`Semana ${i + 1}`} onClick={() => setS(i)} color={i === s ? 'primary' : 'default'} variant={i === s ? 'filled' : 'outlined'} aria-pressed={i === s} />
          ))}
        </Stack>
        <Box sx={{ mx: 'auto', maxWidth: 360, border: `1px solid ${colores.borde}`, borderRadius: 4, bgcolor: colores.fondo, p: 4 }}>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{nombre || 'Plan sin nombre'}</Typography>
          <Typography sx={{ fontFamily: 'var(--fuente-titulos)', fontWeight: 700, fontSize: '1.25rem', mb: 3 }}>
            Semana {s + 1} de {semanas.length}
          </Typography>
          {!semana || semana.rutinas.length === 0 ? (
            <EstadoVacio texto="Esta semana no tiene rutinas." />
          ) : (
            <Stack spacing={3}>
              {semana.rutinas.map((r) => (
                <TarjetaRutina key={r.id} rutina={r} />
              ))}
            </Stack>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5 }}>
        <Button variant="outlined" color="inherit" onClick={alCerrar}>
          Cerrar
        </Button>
      </DialogActions>
    </>
  )
}
