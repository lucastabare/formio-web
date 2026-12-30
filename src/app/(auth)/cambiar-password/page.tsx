import type { Metadata } from 'next'
import { CambioPasswordObligatorio } from '@/components/auth/CambioPasswordObligatorio'

export const metadata: Metadata = { title: 'Cambiar contraseña' }

export default function PaginaCambiarPassword() {
  return <CambioPasswordObligatorio />
}
