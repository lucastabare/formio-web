'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddRounded from '@mui/icons-material/AddRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import { CampoBusqueda } from '@/components/comunes/CampoBusqueda'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { EstadoVacio } from '@/components/comunes/EstadoVacio'
import { FiltroChips } from '@/components/comunes/FiltroChips'
import { MenuAcciones } from '@/components/comunes/MenuAcciones'
import { Encabezado } from '@/components/layout/Encabezado'
import { ChipEstado } from '@/components/usuarios/ChipEstado'
import { SelectorProfe } from '@/components/usuarios/SelectorProfe'
import { useAccionesUsuario } from '@/components/usuarios/useAccionesUsuario'
import { useCarga } from '@/hooks/useCarga'
import { useDebounce } from '@/hooks/useDebounce'
import { useUsuario } from '@/redux'
import { api } from '@/lib/cliente'
import { fecha, kg, nombreCompleto, porcentaje } from '@/lib/formato'
import { esAdmin } from '@/lib/roles'
import type { Paginado, Usuario } from '@/lib/tipos'

type FiltroEstado = 'activo' | 'inactivo' | 'todos'
type FiltroPlan = 'todos' | 'con' | 'sin'

/** Columna de la grilla → orden de la API (12.1). */
export const ORDEN_COLUMNA: Record<string, string> = {
  nombre: 'nombre',
  email: 'email',
  ultimoPesaje: 'ultimoPesaje',
  adherencia: 'adherencia',
  fechaAlta: 'alta',
}

export function parametrosListado(p: {
  buscar: string
  estado: FiltroEstado
  plan: FiltroPlan
  profeId: string
  pagina: number
  tamanio: number
  orden: GridSortModel
}) {
  const orden = p.orden[0]
  return {
    rol: 'alumno',
    buscar: p.buscar.trim() || undefined,
    estado: p.estado === 'todos' ? undefined : p.estado,
    conPlan: p.plan === 'todos' ? undefined : p.plan === 'con',
    profeId: p.profeId || undefined,
    pagina: p.pagina + 1,
    tamanio: p.tamanio,
    orden: orden ? ORDEN_COLUMNA[orden.field] : undefined,
    direccion: orden?.sort ?? undefined,
  }
}

export function ListaAlumnos() {
  const router = useRouter()
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const [buscar, setBuscar] = useState('')
  const busqueda = useDebounce(buscar, 300)
  const [estado, setEstado] = useState<FiltroEstado>('activo')
  const [plan, setPlan] = useState<FiltroPlan>('todos')
  const parametrosUrl = useSearchParams()
  // "Ver sus alumnos" desde /profes llega con ?profeId= (solo lo usa el admin; la API ignora el filtro para un profe).
  const [profeId, setProfeId] = useState(() => (admin ? (parametrosUrl?.get('profeId') ?? '') : ''))
  const [paginacion, setPaginacion] = useState({ page: 0, pageSize: 25 })
  const [orden, setOrden] = useState<GridSortModel>([{ field: 'nombre', sort: 'asc' }])

  const parametros = parametrosListado({ buscar: busqueda, estado, plan, profeId, pagina: paginacion.page, tamanio: paginacion.pageSize, orden })
  const { datos, cargando, error, recargar, setDatos } = useCarga(() => api.get<Paginado<Usuario>>('/usuarios', parametros), [parametros])

  const reemplazar = (u: Usuario) => setDatos(datos ? { ...datos, items: datos.items.map((i) => (i.id === u.id ? u : i)) } : datos)
  const { acciones, dialogos } = useAccionesUsuario({ tipo: 'alumno', esAdmin: admin, alCambiar: reemplazar })

  const columnas = useMemo<GridColDef<Usuario>[]>(
    () =>
      ([] as (GridColDef<Usuario> | null)[]).concat([
        {
          field: 'nombre',
          headerName: 'Alumno',
          flex: 1.4,
          minWidth: 180,
          valueGetter: (_v, u) => nombreCompleto(u),
          renderCell: ({ row }) => (
            <Box sx={{ minWidth: 0, py: 2 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '0.875rem' }} noWrap title={nombreCompleto(row)}>
                {nombreCompleto(row)}
              </Typography>
              {row.debeCambiarPassword ? (
                <Typography sx={{ fontSize: '0.75rem', color: 'warning.main' }}>Todavía no entró</Typography>
              ) : null}
            </Box>
          ),
        },
        { field: 'email', headerName: 'Email', flex: 1.4, minWidth: 200 },
        admin
          ? { field: 'profe', headerName: 'Profe', flex: 1, minWidth: 140, sortable: false, valueGetter: (_v, u) => (u.profe ? nombreCompleto(u.profe) : '—') }
          : null,
        {
          field: 'plan',
          headerName: 'Plan',
          flex: 1.3,
          minWidth: 180,
          sortable: false,
          renderCell: ({ row }) =>
            row.plan ? (
              <Box sx={{ minWidth: 0, py: 2 }}>
                <Typography sx={{ fontSize: '0.875rem' }} noWrap title={row.plan.nombre}>
                  {row.plan.nombre}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: row.plan.terminado ? 'warning.main' : 'text.secondary' }}>
                  {row.plan.cantidadSemanas
                    ? `Semana ${row.plan.semanaVigente} de ${row.plan.cantidadSemanas}${row.plan.terminado ? ' · terminado' : ''}`
                    : `Semana ${row.plan.semanaVigente}`}
                </Typography>
              </Box>
            ) : (
              <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>Sin plan</Typography>
            ),
        },
        {
          field: 'ultimoPesaje',
          headerName: 'Último pesaje',
          minWidth: 140,
          renderCell: ({ row }) =>
            row.ultimoPesaje ? (
              <Box sx={{ py: 2 }}>
                <Typography variant="numero" sx={{ fontSize: '0.875rem' }}>
                  {kg(row.ultimoPesaje.pesoKg)}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{fecha(row.ultimoPesaje.fecha)}</Typography>
              </Box>
            ) : (
              '—'
            ),
        },
        {
          field: 'adherencia',
          headerName: 'Adherencia 7d',
          minWidth: 130,
          renderCell: ({ row }) => (
            <Typography variant="numero" sx={{ fontSize: '0.875rem' }}>
              {row.adherencia7d?.pct === null || row.adherencia7d?.pct === undefined ? '—' : porcentaje(row.adherencia7d.pct)}
            </Typography>
          ),
        },
        { field: 'activo', headerName: 'Estado', minWidth: 110, sortable: false, renderCell: ({ row }) => <ChipEstado activo={row.activo} /> },
        {
          field: 'acciones',
          headerName: '',
          width: 64,
          sortable: false,
          disableColumnMenu: true,
          renderCell: ({ row }) => <MenuAcciones etiqueta={`Acciones de ${nombreCompleto(row)}`} acciones={acciones(row)} />,
        },
      ]).filter((c): c is GridColDef<Usuario> => c !== null),
    [admin, acciones],
  )

  return (
    <Stack spacing={4}>
      <Encabezado titulo="Alumnos" />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'center' }} justifyContent="space-between">
        <CampoBusqueda valor={buscar} alCambiar={setBuscar} placeholder="Buscar por nombre o email" sx={{ width: { xs: '100%', md: 360 } }} />
        <Button component={Link} href="/alumnos/nuevo" variant="principal" startIcon={<AddRounded />}>
          Nuevo alumno
        </Button>
      </Stack>
      <Stack direction="row" spacing={5} useFlexGap flexWrap="wrap" alignItems="center">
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
        <FiltroChips
          etiqueta="Plan"
          valor={plan}
          alCambiar={(v) => {
            setPlan(v)
            setPaginacion((p) => ({ ...p, page: 0 }))
          }}
          opciones={[
            { valor: 'todos', etiqueta: 'Todos' },
            { valor: 'con', etiqueta: 'Con plan' },
            { valor: 'sin', etiqueta: 'Sin plan' },
          ]}
        />
        {admin ? (
          <SelectorProfe
            label="Profe"
            size="small"
            conTodos
            valor={profeId}
            alCambiar={(v) => {
              setProfeId(v)
              setPaginacion((p) => ({ ...p, page: 0 }))
            }}
            sx={{ minWidth: 220 }}
          />
        ) : null}
      </Stack>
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
              onRowClick={({ row }) => router.push(`/alumnos/${row.id}`)}
              slotProps={{ loadingOverlay: { variant: 'skeleton', noRowsVariant: 'skeleton' } }}
              slots={{
                noRowsOverlay: () => (
                  <EstadoVacio
                    icono={<GroupsRounded />}
                    texto={busqueda || estado !== 'activo' || plan !== 'todos' ? 'No hay alumnos con esos filtros.' : 'Todavía no tenés alumnos.'}
                    accion={
                      <Button component={Link} href="/alumnos/nuevo" variant="principal" startIcon={<AddRounded />}>
                        Nuevo alumno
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
