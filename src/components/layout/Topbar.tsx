'use client'

import Link from 'next/link'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import IconButton from '@mui/material/IconButton'
import MuiLink from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MenuRounded from '@mui/icons-material/MenuRounded'
import { useAppDispatch, useAppSelector } from '@/redux'
import { colores } from '@/theme/tokens'
import { MenuUsuario } from './MenuUsuario'

/** Barra superior: hamburguesa (< 900 px), título de la página, migas en las vistas de detalle y menú del usuario. */
export function Topbar({ conHamburguesa }: { conHamburguesa: boolean }) {
  const dispatch = useAppDispatch()
  const titulo = useAppSelector((e) => e.ui.titulo)
  const migas = useAppSelector((e) => e.ui.migas)

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (t) => t.zIndex.appBar,
        bgcolor: 'rgba(9, 9, 11, 0.85)',
        backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${colores.borde}`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={3} sx={{ minHeight: 64, px: { xs: 4, md: 6 } }}>
        {conHamburguesa ? (
          <IconButton aria-label="Abrir menú" onClick={() => dispatch.ui.abrirDrawer()} sx={{ width: 44, height: 44 }}>
            <MenuRounded />
          </IconButton>
        ) : null}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {migas.length > 0 ? (
            <Breadcrumbs aria-label="Ubicación" sx={{ fontSize: '0.75rem', '& .MuiBreadcrumbs-li': { minWidth: 0 } }}>
              {migas.map((m) =>
                m.href ? (
                  <MuiLink key={m.etiqueta} component={Link} href={m.href} underline="hover" color="text.secondary">
                    {m.etiqueta}
                  </MuiLink>
                ) : (
                  <Typography key={m.etiqueta} sx={{ fontSize: '0.75rem', color: 'text.secondary' }} noWrap>
                    {m.etiqueta}
                  </Typography>
                ),
              )}
            </Breadcrumbs>
          ) : null}
          <Typography component="h1" variant="h4" noWrap title={titulo}>
            {titulo}
          </Typography>
        </Box>
        <MenuUsuario />
      </Stack>
    </Box>
  )
}
