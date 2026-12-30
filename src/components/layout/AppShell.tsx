'use client'

import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell({ children }: { children: ReactNode }) {
  const tema = useTheme()
  // Antes de hidratar se asume escritorio (noSsr false): el drawer temporal aparece recién en el cliente.
  const compacto = useMediaQuery(tema.breakpoints.down('md'))

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar variante={compacto ? 'temporal' : 'permanente'} />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar conHamburguesa={compacto} />
        <Box component="main" id="contenido" sx={{ flex: 1, p: { xs: 4, md: 6 }, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
