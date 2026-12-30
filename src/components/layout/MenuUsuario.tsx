'use client'

import { useState } from 'react'
import Link from 'next/link'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import LogoutRounded from '@mui/icons-material/LogoutRounded'
import PersonRounded from '@mui/icons-material/PersonRounded'
import { useUsuario } from '@/redux'
import { auth, navegacion } from '@/lib/cliente'
import { iniciales, nombreCompleto } from '@/lib/formato'
import { nombreRol } from '@/lib/roles'
import { colores } from '@/theme/tokens'

export function MenuUsuario() {
  const usuario = useUsuario()
  const [ancla, setAncla] = useState<HTMLElement | null>(null)
  if (!usuario) return null

  const cerrarSesion = async () => {
    setAncla(null)
    try {
      await auth.logout()
    } finally {
      navegacion.ir('/login')
    }
  }

  return (
    <>
      <ButtonBase
        onClick={(e) => setAncla(e.currentTarget)}
        aria-label="Menú del usuario"
        aria-haspopup="menu"
        aria-expanded={ancla ? 'true' : undefined}
        sx={{ borderRadius: 1.5, px: 2, minHeight: 44, gap: 2 }}
      >
        <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.2 }}>{nombreCompleto(usuario)}</Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', lineHeight: 1.2 }}>{nombreRol(usuario.roles)}</Typography>
        </Box>
        <Avatar sx={{ width: 36, height: 36, bgcolor: colores.superficie, color: 'text.primary', fontSize: '0.875rem', border: `1px solid ${colores.borde}` }}>
          {iniciales(usuario)}
        </Avatar>
      </ButtonBase>
      <Menu
        anchorEl={ancla}
        open={Boolean(ancla)}
        onClose={() => setAncla(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}
      >
        <Box sx={{ px: 4, py: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>{nombreCompleto(usuario)}</Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{usuario.email}</Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 1 }}>{nombreRol(usuario.roles)}</Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/mi-cuenta" onClick={() => setAncla(null)} sx={{ minHeight: 44 }}>
          <ListItemIcon>
            <PersonRounded fontSize="small" />
          </ListItemIcon>
          Mi cuenta
        </MenuItem>
        <MenuItem onClick={() => void cerrarSesion()} sx={{ minHeight: 44 }}>
          <ListItemIcon>
            <LogoutRounded fontSize="small" />
          </ListItemIcon>
          Cerrar sesión
        </MenuItem>
      </Menu>
    </>
  )
}
