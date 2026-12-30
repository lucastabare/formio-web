import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { StoreProvider } from '@/components/layout/StoreProvider'
import { AppShell } from '@/components/layout/AppShell'
import { sesionActual } from '@/lib/servidor/sesionActual'
import { puedeEntrarWeb } from '@/lib/roles'

export const dynamic = 'force-dynamic'

export default async function LayoutApp({ children }: { children: ReactNode }) {
  // El middleware ya filtra; esto cubre el caso de una cookie que vence entre el middleware y el render.
  const sesion = await sesionActual()
  if (!sesion) redirect('/login')
  if (!puedeEntrarWeb(sesion.roles)) redirect('/login?error=solo-alumno')
  if (sesion.debeCambiarPassword) redirect('/cambiar-password')

  return (
    <StoreProvider sesion={sesion}>
      <AppShell>{children}</AppShell>
    </StoreProvider>
  )
}
