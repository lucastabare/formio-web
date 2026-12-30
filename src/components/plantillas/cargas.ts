import { api } from '@/lib/cliente'
import type { Paginado, PlantillaResumen } from '@/lib/tipos'

/** Plantillas visibles (propias + globales) para los selectores. */
export const cargarPlantillasParaSelector = () => api.get<Paginado<PlantillaResumen>>('/plantillas', { tamanio: 100 })
