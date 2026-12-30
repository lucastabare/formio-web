'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import SportsRounded from '@mui/icons-material/SportsRounded'
import { CampoBusqueda } from '@/components/comunes/CampoBusqueda'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { FiltroChips } from '@/components/comunes/FiltroChips'
import { MenuAcciones, type AccionMenu } from '@/components/comunes/MenuAcciones'
import { Encabezado } from '@/components/layout/Encabezado'
import { ChipEstado } from '@/components/usuarios/ChipEstado'
import { useAccionesUsuario } from '@/components/usuarios/useAccionesUsuario'
import { useCarga } from '@/hooks/useCarga'
import { useDebounce } from '@/hooks/useDebounce'
import { api } from '@/lib/cliente'
import { fecha, nombreCompleto } from '@/lib/formato'
import type { Paginado, Usuario } from '@/lib/tipos'

type FiltroEstado = 'activo' | 'inactivo' | 'todos'

/** Columna → orden de la API. La cantidad de alumnos no se puede ordenar del lado del servidor. */
const ORDEN_COLUMNA: Record<string, string> = { nombre: 'nombre', email: 'email', fechaAlta: 'alta' }

export function parametrosProfes(p: { buscar: string; estado: FiltroEstado; pagina: number; tamanio: number; orden: GridSortModel }) {
  const orden = p.orden[0]
  return {
    rol: 'profe',
    buscar: p.buscar.trim() || undefined,
    estado: p.estado === 'todos' ? undefined : p.estado,
    pagina: p.pagina + 1,
    tamanio: p.tamanio,
    orden: orden ? ORDEN_COLUMNA[orden.field] : undefined,
    direccion: orden?.sort ?? undefined,
  }
}

/** /profes (solo admin; el middleware y el BFF lo bloquean para un profe). */
export function ListaProfes() {
  const router = useRouter()
  const [buscar, setBuscar] = useState('')
  const busqueda = useDebounce(buscar, 300)
  const [estado, setEstado] = useState<FiltroEstado>('activo')
  const [paginacion, setPaginacion] = useState({ page: 0, pageSize: 25 })
  const [orden, setOrden] = useState<GridSortModel>([{ field: 'nombre', sort: 'asc' }])

  const parametros = parametrosProfes({ buscar: busqueda, estado, pagina: paginacion.page, tamanio: paginacion.pageSize, orden })
  const { datos, cargando, error, recargar, setDatos } = useCarga(() => api.get<Paginado<Usuario>>('/usuarios', parametros), [parametros])
  const reemplazar = (u: Usuario) => setDatos(datos ? { ...datos, items: datos.items.map((i) => (i.id === u.id ? { ...i, ...u, cantidadAlumnos: u.cantidadAlumnos ?? i.cantidadAlumnos } : i)) } : datos)
  const { acciones, dialogos } = useAccionesUsuario({ tipo: 'profe', esAdmin: true, alCambiar: reemplazar })

  const columnas = useMemo<GridColDef<Usuario>[]>(() => {
    const accionesDe = (u: Usuario): AccionMenu[] => [
      { id: 'alumnos', etiqueta: 'Ver sus alumnos', icono: <GroupsRounded fontSize="small" />, alElegir: () => router.push(`/alumnos?profeId=${u.id}`) },
      ...acciones(u),
    ]
    return [
      {
        field: 'nombre',
        headerName: 'Profe',
        flex: 1.4,
        minWidth: 180,
        valueGetter: (_v, u) => nombreCompleto(u),
        renderCell: ({ row }) => (
          <Box sx={{ minWidth: 0, py: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '0.875rem' }} noWrap title={nombreCompleto(row)}>
              {nombreCompleto(row)}
            </Typography>
            {row.debeCambiarPassword ? <Typography sx={{ fontSize: '0.75rem', color: 'warning.main' }}>Todavía no entró</Typography> : null}
          </Box>
        ),
      },
      { field: 'email', headerName: 'Email', flex: 1.4, minWidth: 200 },
      {
        field: 'cantidadAlumnos',
        headerName: 'Alumnos',
        minWidth: 110,
        sortable: false,
        renderCell: ({ row }) => (
          <Typography variant="numero" sx={{ fontSize: '0.875rem' }}>
            {row.cantidadAlumnos ?? 0}
          </Typography>
        ),
      },
      { field: 'fechaAlta', headerName: 'Alta', minWidth: 120, valueGetter: (_v, u) => fecha(u.fechaAlta) },
      { field: 'activo', headerName: 'Estado', minWidth: 110, sortable: false, renderCell: ({ row }) => <ChipEstado activo={row.activo} /> },
      {
        field: 'acciones',
        headerName: '',
        width: 64,
        sortable: false,
        disableColumnMenu: true,
        renderCell: ({ row }) => <MenuAcciones etiqueta={`Acciones de ${nombreCompleto(row)}`} acciones={accionesDe(row)} />,
      },
    ]
  }, [acciones, router])

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Profes" />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }} justifyContent="space-between">
        <CampoBusqueda valor={buscar} alCambiar={setBuscar} placeholder="Buscar por nombre o email" sx={{ width: { xs: '100%', md: 360 } }} />
        <Button component={Link} href="/profes/nuevo" variant="principal" startIcon={<AddRounded />}>
          Nuevo profe
        </Button>
      </Stack>
      <FiltroChips
        etiqueta="Estado"
        valor={estado}
        alCambiar={(v) => {
          setEstado(v)
          setPaginacion((p) => ({ ...p, page: 0 }))
        }}
        opciones={[
          { valor: 'activo', etiqueta: 'Activos' },
          { valor: 'inactivo', etiqueta: 'Inactivos' },
          { valor: 'todos', etiqueta: 'Todos' },
        ]}
      />
      <Card>
        {error ? (
          <ErrorCarga mensaje={error} alReintentar={recargar} />
        ) : (
          <Box sx={{ height: 640, width: '100%' }}>
            <DataGrid
              rows={datos?.items ?? []}
              columns={columnas}
              loading={cargando}
              rowCount={datos?.total ?? 0}
              paginationMode="server"
              sortingMode="server"
              paginationModel={paginacion}
              onPaginationModelChange={setPaginacion}
              pageSizeOptions={[25, 50, 100]}
              sortModel={orden}
              onSortModelChange={(m) => {
                setOrden(m)
                setPaginacion((p) => ({ ...p, page: 0 }))
              }}
              getRowHeight={() => 'auto'}
              disableRowSelectionOnClick
              disableColumnFilter
              onRowClick={({ row }) => router.push(`/alumnos?profeId=${row.id}`)}
              slotProps={{ loadingOverlay: { variant: 'skeleton', noRowsVariant: 'skeleton' } }}
              slots={{
                noRowsOverlay: () => (
                  <EstadoVacio
                    icono={<SportsRounded />}
                    texto={busqueda || estado !== 'activo' ? 'No hay profes con esos filtros.' : 'Todavía no hay profes.'}
                    accion={
                      <Button component={Link} href="/profes/nuevo" variant="principal" startIcon={<AddRounded />}>
                        Nuevo profe
                      </Button>
                    }
                  />
                ),
              }}
              sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
            />
          </Box>
        )}
      </Card>
      {dialogos}
    </Stack>
  )
}
