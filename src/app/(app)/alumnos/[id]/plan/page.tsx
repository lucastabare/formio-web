import { EditorPlanAlumno } from '@/components/plantillas/EditorPlanAlumno'

export default async function PaginaPlanAlumno({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditorPlanAlumno alumnoId={id} />
}
