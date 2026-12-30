'use client'

import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

/** Mouse/touch (con 4 px de tolerancia para no robar los clics) y teclado (espacio para agarrar, flechas para mover). */
export function useSensoresOrden() {
  return useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
}

export const anunciosOrden = {
  onDragStart: () => 'Agarraste el elemento. Movelo con las flechas y soltalo con espacio.',
  onDragOver: () => '',
  onDragEnd: ({ over }: { over: unknown }) => (over ? 'Listo, quedó en su nuevo lugar.' : 'Se canceló el movimiento.'),
  onDragCancel: () => 'Se canceló el movimiento.',
}
