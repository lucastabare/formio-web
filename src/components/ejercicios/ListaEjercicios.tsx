'use client'

import { useState } from 'react'
import Link from 'next/link'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded'
import { CargarMas } from '@/components/comunes/CargarMas'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { Encabezado } from '@/components/layout/Encabezado'
import { useDebounce } from '@/hooks/useDebounce'
import { useUsuario } from '@/redux'
import { numero } from '@/lib/formato'
import { esAdmin } from '@/lib/roles'
import { DetalleEjercicio } from './DetalleEjercicio'
import { FiltrosEjercicios } from './FiltrosEjercicios'
import { GrillaEjercicios, TarjetaEjercicio } from './TarjetaEjercicio'
import { FILTRO_VACIO, useEjercicios, type FiltroEjercicios } from './useEjercicios'

export function ListaEjercicios() {
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const [filtro, setFiltro] = useState<FiltroEjercicios>(FILTRO_VACIO)
  const buscar = useDebounce(filtro.buscar, 300)
  const { items, total, cargando, error, hayMas, cargarMas, recargar } = useEjercicios({ ...filtro, buscar })
  const [abierto, setAbierto] = useState<string | null>(null)

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Ejercicios" />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="space-between" alignItems={{ sm: 'center' }}>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
          {admin ? 'Los que creás son globales: los ven todos los profes.' : 'Los que creás son propios: los ven vos y tus alumnos.'}
        </Typography>
        <Button component={Link} href="/ejercicios/nuevo" variant="principal" startIcon={<AddRounded />}>
          Nuevo ejercicio
        </Button>
      </Stack>
      <Card sx={{ p: { xs: 4, md: 5 } }}>
        <FiltrosEjercicios valor={filtro} alCambiar={setFiltro} />
      </Card>
      {error && items.length === 0 ? (
        <Card>
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        </Card>
      ) : !cargando && items.length === 0 ? (
        <Card>
          <EstadoVacio
            icono={<FitnessCenterRounded />}
            texto="No hay ejercicios con esos filtros."
            accion={
              <Button variant="outlined" color="inherit" onClick={() => setFiltro(FILTRO_VACIO)}>
                Limpiar filtros
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }} aria-live="polite">
            {cargando && items.length === 0 ? 'Buscando…' : `${numero(total)} ejercicios`}
          </Typography>
          <GrillaEjercicios>
            {items.map((e) => (
              <TarjetaEjercicio key={e.id} ejercicio={e} alElegir={() => setAbierto(e.id)} />
            ))}
            {cargando && items.length === 0 ? Array.from({ length: 12 }, (_, i) => <Skeleton key={i} variant="rounded" height={220} />) : null}
          </GrillaEjercicios>
          <CargarMas hayMas={hayMas} cargando={cargando && items.length > 0} alCargar={cargarMas} />
        </>
      )}
      <DetalleEjercicio id={abierto} alCerrar={() => setAbierto(null)} />
    </Stack>
  )
}
