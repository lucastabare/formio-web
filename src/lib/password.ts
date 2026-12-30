import { z } from 'zod'

/** Mismas reglas que la API (12.1): 8 a 128 caracteres, al menos una letra y un número. */
export const REGLAS_PASSWORD = [
  { id: 'largo', texto: 'Al menos 8 caracteres', cumple: (v: string) => v.length >= 8 && v.length <= 128 },
  { id: 'letra', texto: 'Una letra', cumple: (v: string) => /\p{L}/u.test(v) },
  { id: 'numero', texto: 'Un número', cumple: (v: string) => /\d/.test(v) },
] as const

export const esquemaCambioPassword = z
  .object({
    passwordActual: z.string().min(1, 'Ingresá tu contraseña actual o la temporal.'),
    passwordNueva: z
      .string()
      .min(8, 'Tiene que tener al menos 8 caracteres.')
      .max(128, 'Hasta 128 caracteres.')
      .regex(/\p{L}/u, 'Tiene que tener al menos una letra.')
      .regex(/\d/, 'Tiene que tener al menos un número.'),
    confirmacion: z.string().min(1, 'Repetí la contraseña nueva.'),
  })
  .refine((v) => v.passwordNueva === v.confirmacion, { path: ['confirmacion'], message: 'Las contraseñas no coinciden.' })
  .refine((v) => v.passwordNueva !== v.passwordActual, { path: ['passwordNueva'], message: 'Tiene que ser distinta de la actual.' })

export type CambioPassword = z.infer<typeof esquemaCambioPassword>
