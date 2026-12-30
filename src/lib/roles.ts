/** Roles tal como los serializa la API (enum camelCase). */
export const ROLES = ['admin', 'profe', 'alumno'] as const
export type Rol = (typeof ROLES)[number]

export const esAdmin = (roles: readonly string[]) => roles.includes('admin')
export const esProfe = (roles: readonly string[]) => roles.includes('profe')

/** La web es solo para admins y profes: un usuario que solo es alumno no entra. */
export const puedeEntrarWeb = (roles: readonly string[]) => esAdmin(roles) || esProfe(roles)

export const nombreRol = (roles: readonly string[]) => (esAdmin(roles) ? 'Admin' : esProfe(roles) ? 'Profe' : 'Alumno')

export const MENSAJE_SOLO_ALUMNO = 'La web es para profes y administradores. Usá la app Formio.'
