import { z } from 'zod'

const nombre = (campo: string) =>
  z.string().trim().min(1, `Completá el ${campo}.`).max(60, `El ${campo} puede tener hasta 60 caracteres.`)

/** Mismas reglas que la API (ReglasPersona): nombre y apellido 1–60, email válido, teléfono opcional hasta 30. */
export const esquemaDatosPersona = z.object({
  nombre: nombre('nombre'),
  apellido: nombre('apellido'),
  email: z.string().trim().min(1, 'Completá el email.').max(256, 'Hasta 256 caracteres.').email('Ingresá un email válido.'),
  telefono: z
    .string()
    .trim()
    .max(30, 'Hasta 30 caracteres.')
    .refine((v) => v === '' || /^[+\d][\d\s-]*$/.test(v), 'El teléfono solo puede tener +, números, espacios y guiones.'),
})

export type DatosPersona = z.infer<typeof esquemaDatosPersona>

export const esquemaAltaAlumno = esquemaDatosPersona
  .extend({
    profeId: z.string(),
    plantillaId: z.string(),
    fechaInicio: z.string(),
  })
  .refine((v) => !v.plantillaId || /^\d{4}-\d{2}-\d{2}$/.test(v.fechaInicio), {
    path: ['fechaInicio'],
    message: 'Elegí la fecha de inicio del plan.',
  })

export type DatosAltaAlumno = z.infer<typeof esquemaAltaAlumno>

/** Cuerpo para la API: teléfono vacío → null. */
export const cuerpoPersona = (d: DatosPersona) => ({
  nombre: d.nombre.trim(),
  apellido: d.apellido.trim(),
  email: d.email.trim(),
  telefono: d.telefono.trim() || null,
})
