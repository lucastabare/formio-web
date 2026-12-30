import { FormEjercicio } from '@/components/ejercicios/FormEjercicio'

export default async function PaginaEditarEjercicio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FormEjercicio id={id} />
}
