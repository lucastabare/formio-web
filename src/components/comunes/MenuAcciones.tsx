'use client'

import { useState, type ReactNode } from 'react'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'

export interface AccionMenu {
  id: string
  etiqueta: string
  icono?: ReactNode
  peligro?: boolean
  deshabilitada?: boolean
  alElegir: () => void
}

/** Menú "⋯" de acciones de una fila o card. No propaga el clic (la fila es clickeable). */
export function MenuAcciones({ acciones, etiqueta = 'Acciones' }: { acciones: AccionMenu[]; etiqueta?: string }) {
  const [ancla, setAncla] = useState<HTMLElement | null>(null)
  const visibles = acciones.filter(Boolean)
  if (visibles.length === 0) return null
  return (
    <>
      <IconButton
        aria-label={etiqueta}
        aria-haspopup="menu"
        onClick={(e) => {
          e.stopPropagation()
          setAncla(e.currentTarget)
        }}
        onKeyDown={(e) => e.stopPropagation()}
        sx={{ width: 44, height: 44 }}
      >
        <MoreHorizRounded />
      </IconButton>
      <Menu
        anchorEl={ancla}
        open={Boolean(ancla)}
        onClose={() => setAncla(null)}
        onClick={(e) => e.stopPropagation()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {visibles.map((a) => (
          <MenuItem
            key={a.id}
            disabled={a.deshabilitada}
            onClick={() => {
              setAncla(null)
              a.alElegir()
            }}
            sx={{ minHeight: 44, color: a.peligro ? 'error.main' : undefined }}
          >
            {a.icono ? <ListItemIcon sx={{ color: 'inherit' }}>{a.icono}</ListItemIcon> : null}
            {a.etiqueta}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
