import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import { Logo } from '@/components/marca/Logo'

export default function LayoutAuth({ children }: { children: ReactNode }) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: { xs: 4, md: 6 },
        background: 'radial-gradient(ellipse at top, rgba(220, 38, 38, 0.12), transparent 60%)',
      }}
    >
      <Stack spacing={8} alignItems="center" sx={{ width: '100%', maxWidth: 420 }}>
        <Logo alto={40} />
        {children}
      </Stack>
    </Box>
  )
}
