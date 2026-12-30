'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded'
import { CargarMas } from '@/components/comunes/CargarMas'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { FiltrosEjercicios } from '@/components/ejercicios/FiltrosEjercicios'
import { GrillaEjercicios, TarjetaEjercicio } from '@/components/ejercicios/TarjetaEjercicio'
import { FILTRO_VACIO, useEjercicios, type FiltroEjercicios } from '@/components/ejercicios/useEjercicios'
import { useDebounce } from '@/hooks/useDebounce'
import type { EjercicioResumen } from '@/lib/tipos'

/** Diálogo para elegir uno o varios ejercicios (con búsqueda, filtros y miniatura animada al pasar el mouse). */
export function SelectorEjercicios({ abierto, alCerrar, alAgregar }: { abierto: boolean; alCerrar: () => void; alAgregar: (e: EjercicioResumen[]) => void }) {
  const tema = useTheme()
  const completo = useMediaQuery(tema.breakpoints.down('md'))
  return (
    <Dialog open={abierto} onClose={alCerrar} maxWidth="lg" fullWidth fullScreen={completo} aria-labelledby="selector-titulo">
      {abierto ? <Contenido alCerrar={alCerrar} alAgregar={alAgregar} /> : null}
    </Dialog>
  )
}

function Contenido({ alCerrar, alAgregar }: { alCerrar: () => void; alAgregar: (e: EjercicioResumen[]) => void }) {
  const [filtro, setFiltro] = useState<FiltroEjercicios>(FILTRO_VACIO)
  const buscar = useDebounce(filtro.buscar, 300)
  const { items, cargando, error, hayMas, cargarMas, recargar } = useEjercicios({ ...filtro, buscar })
  const [elegidos, setElegidos] = useState<EjercicioResumen[]>([])

  const alternar = (e: EjercicioResumen) =>
    setElegidos((actuales) => (actuales.some((x) => x.id === e.id) ? actuales.filter((x) => x.id !== e.id) : [...actuales, e]))

  return (
    <>
      <DialogTitle id="selector-titulo">Agregar ejercicios</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ mb: 4 }}>
          <FiltrosEjercicios valor={filtro} alCambiar={setFiltro} />
        </Box>
        {error && items.length === 0 ? (
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        ) : !cargando && items.length === 0 ? (
          <EstadoVacio icono={<FitnessCenterRounded />} texto="No hay ejercicios con esos filtros." />
        ) : (
          <>
            <GrillaEjercicios>
              {items.map((e) => (
                <TarjetaEjercicio key={e.id} ejercicio={e} seleccionado={elegidos.some((x) => x.id === e.id)} alElegir={() => alternar(e)} />
              ))}
              {cargando && items.length === 0 ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} variant="rounded" height={220} />) : null}
            </GrillaEjercicios>
            <CargarMas hayMas={hayMas} cargando={cargando && items.length > 0} alCargar={cargarMas} />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 6, py: 4, gap: 2 }}>
        <Typography sx={{ flex: 1, fontSize: '0.875rem', color: 'text.secondary' }} aria-live="polite">
          {elegidos.length === 0 ? 'Elegí uno o varios.' : `${elegidos.length} elegido${elegidos.length === 1 ? '' : 's'} · 3 series de 10–12 reps, 90 s de descanso`}
        </Typography>
        <Button color="inherit" onClick={alCerrar}>
          Cancelar
        </Button>
        <Button
          variant="principal"
          disabled={elegidos.length === 0}
          onClick={() => {
            alAgregar(elegidos)
            alCerrar()
          }}
        >
          {elegidos.length > 1 ? `Agregar ${elegidos.length} ejercicios` : 'Agregar ejercicio'}
        </Button>
      </DialogActions>
    </>
  )
}
