import { Suspense } from 'react'
import { FichaAlumno } from '@/components/alumnos/FichaAlumno'

export default async function PaginaFichaAlumno({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <Suspense>
      <FichaAlumno alumnoId={id} />
    </Suspense>
  )
}
