import type { SvgIconComponent } from '@mui/icons-material'
import SpaceDashboardRounded from '@mui/icons-material/SpaceDashboardRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import ViewWeekRounded from '@mui/icons-material/ViewWeekRounded'
import FitnessCenterRounded from '@mui/icons-material/FitnessCenterRounded'
import BadgeRounded from '@mui/icons-material/BadgeRounded'
import { esAdmin } from '@/lib/roles'

export interface ItemMenu {
  id: string
  etiqueta: string
  ruta: string
  icono: SvgIconComponent
  soloAdmin?: boolean
}

export const ITEMS_MENU: ItemMenu[] = [
  { id: 'dashboard', etiqueta: 'Dashboard', ruta: '/', icono: SpaceDashboardRounded },
  { id: 'alumnos', etiqueta: 'Alumnos', ruta: '/alumnos', icono: GroupsRounded },
  { id: 'plantillas', etiqueta: 'Plantillas', ruta: '/plantillas', icono: ViewWeekRounded },
  { id: 'ejercicios', etiqueta: 'Ejercicios', ruta: '/ejercicios', icono: FitnessCenterRounded },
  { id: 'profes', etiqueta: 'Profes', ruta: '/profes', icono: BadgeRounded, soloAdmin: true },
]

/** Lo que ve cada rol: las opciones de admin no aparecen para un profe (y el server también las bloquea). */
export const itemsDeMenu = (roles: readonly string[]) => ITEMS_MENU.filter((i) => !i.soloAdmin || esAdmin(roles))

export const rutaActiva = (actual: string, ruta: string) =>
  ruta === '/' ? actual === '/' : actual === ruta || actual.startsWith(`${ruta}/`)
