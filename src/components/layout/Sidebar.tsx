'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import MenuOpenRounded from '@mui/icons-material/MenuOpenRounded'
import MenuRounded from '@mui/icons-material/MenuRounded'
import { useAppDispatch, useAppSelector, useUsuario } from '@/redux'
import { anchoSidebar, colores } from '@/theme/tokens'
import { Logo } from '@/components/marca/Logo'
import { itemsDeMenu, rutaActiva } from './menu'

export interface SidebarProps {
  variante: 'permanente' | 'temporal'
}

/** Menú lateral. El botón de colapsar va arriba, junto al logo; colapsado muestra solo íconos con tooltip. */
export function Sidebar({ variante }: SidebarProps) {
  const pathname = usePathname() ?? '/'
  const dispatch = useAppDispatch()
  const usuario = useUsuario()
  const sidebar = useAppSelector((e) => e.ui.sidebar)
  const drawerAbierto = useAppSelector((e) => e.ui.drawerAbierto)
  const temporal = variante === 'temporal'
  const mini = !temporal && sidebar === 'mini'
  const ancho = mini ? anchoSidebar.colapsado : anchoSidebar.expandido
  const items = itemsDeMenu(usuario?.roles ?? [])

  const contenido = (
    <Stack component="nav" aria-label="Menú principal" sx={{ height: '100%', width: ancho, transition: 'width 160ms ease' }}>
      <Stack
        direction={mini ? 'column' : 'row'}
        alignItems="center"
        spacing={mini ? 2 : 2}
        sx={{ px: mini ? 0 : 4, pt: 4, pb: 3, minHeight: 64, justifyContent: mini ? 'center' : 'space-between' }}
      >
        <Box component={Link} href="/" aria-label="Ir al dashboard" sx={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
          <Logo variante={mini ? 'isotipo' : 'completo'} alto={mini ? 32 : 26} />
        </Box>
        {temporal ? null : (
          <Tooltip title={mini ? 'Expandir menú' : 'Colapsar menú'} placement="right">
            <IconButton
              onClick={() => dispatch.ui.alternarSidebar()}
              aria-label={mini ? 'Expandir menú' : 'Colapsar menú'}
              sx={{ width: 44, height: 44, color: 'text.secondary' }}
            >
              {mini ? <MenuRounded /> : <MenuOpenRounded />}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      <List sx={{ px: mini ? 2 : 3, display: 'grid', gap: 1 }}>
        {items.map((item) => {
          const activo = rutaActiva(pathname, item.ruta)
          const Icono = item.icono
          const boton = (
            <ListItemButton
              key={item.id}
              component={Link}
              href={item.ruta}
              aria-current={activo ? 'page' : undefined}
              aria-label={mini ? item.etiqueta : undefined}
              onClick={() => temporal && dispatch.ui.cerrarDrawer()}
              sx={{
                minHeight: 44,
                borderRadius: 1.5,
                px: mini ? 0 : 3,
                gap: 3,
                justifyContent: mini ? 'center' : 'flex-start',
                color: activo ? 'text.primary' : 'text.secondary',
                bgcolor: activo ? colores.rojoIndicador : 'transparent',
                position: 'relative',
                '&:hover': { bgcolor: activo ? colores.rojoIndicador : colores.superficie, color: 'text.primary' },
                '&::before': activo
                  ? { content: '""', position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2, bgcolor: colores.rojo }
                  : undefined,
              }}
            >
              <Icono fontSize="small" sx={{ color: activo ? colores.rojoHighlight : 'inherit' }} />
              {mini ? null : (
                <Typography component="span" sx={{ fontSize: '0.875rem', fontWeight: activo ? 600 : 500 }}>
                  {item.etiqueta}
                </Typography>
              )}
            </ListItemButton>
          )
          return mini ? (
            <Tooltip key={item.id} title={item.etiqueta} placement="right">
              {boton}
            </Tooltip>
          ) : (
            boton
          )
        })}
      </List>
    </Stack>
  )

  if (temporal) {
    return (
      <Drawer
        variant="temporary"
        open={drawerAbierto}
        onClose={() => dispatch.ui.cerrarDrawer()}
        ModalProps={{ keepMounted: true }}
        PaperProps={{ sx: { bgcolor: 'background.paper', borderRight: `1px solid ${colores.borde}`, border: 0 } }}
      >
        {contenido}
      </Drawer>
    )
  }

  return (
    <Box
      component="aside"
      sx={{
        width: ancho,
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        bgcolor: 'background.paper',
        borderRight: `1px solid ${colores.borde}`,
        transition: 'width 160ms ease',
        overflowX: 'hidden',
      }}
    >
      {contenido}
    </Box>
  )
}
