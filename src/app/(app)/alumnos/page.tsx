import { Suspense } from 'react'
import { ListaAlumnos } from '@/components/alumnos/ListaAlumnos'

export default function PaginaAlumnos() {
  return (
    <Suspense>
      <ListaAlumnos />
    </Suspense>
  )
}
