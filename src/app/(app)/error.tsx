'use client'

import { ErrorCarga } from '@/components/comunes/ErrorCarga'

export default function ErrorApp({ reset }: { error: Error; reset: () => void }) {
  return <ErrorCarga mensaje="Algo salió mal al mostrar esta pantalla." alReintentar={reset} />
}
