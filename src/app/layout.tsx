import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { RegistroTema } from '@/theme/RegistroTema'
import { variablesFuentes } from '@/theme/fuentes'
import { colores } from '@/theme/tokens'
import { Toasts } from '@/components/layout/Toasts'

export const metadata: Metadata = {
  title: { default: 'Formio', template: '%s · Formio' },
  description: 'Gestión de alumnos, planes y seguimiento de Formio.',
  applicationName: 'Formio',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: colores.fondo,
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={variablesFuentes}>
      <body>
        <RegistroTema>
          {children}
          <Toasts />
        </RegistroTema>
      </body>
    </html>
  )
}
