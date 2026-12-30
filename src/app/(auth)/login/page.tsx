import type { Metadata } from 'next'
import { FormLogin } from '@/components/auth/FormLogin'

export const metadata: Metadata = { title: 'Ingresar' }

export default async function PaginaLogin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const parametros = await searchParams
  const texto = (v: string | string[] | undefined) => (typeof v === 'string' ? v : undefined)
  return <FormLogin error={texto(parametros.error)} volver={texto(parametros.volver)} />
}
