import { EditorPlantilla } from '@/components/plantillas/EditorPlantilla'

export default async function PaginaPlantilla({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditorPlantilla id={id} />
}
