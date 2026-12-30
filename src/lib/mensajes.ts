export const URL_DESCARGA_APP = 'https://formio.canchayasoft.com/descargar'
export const URL_WEB = 'https://formio.canchayasoft.com'

interface DatosAcceso {
  nombre: string
  email: string
  temporal: string
}

/** Mensaje listo para mandar por WhatsApp al alumno nuevo (o al que se le reseteó la contraseña). */
export const mensajeAlumno = ({ nombre, email, temporal }: DatosAcceso) =>
  `Hola ${nombre}! Ya tenés tu acceso a Formio. Descargá la app acá ${URL_DESCARGA_APP} y entrá con ${email} y la contraseña ${temporal}. La primera vez te va a pedir que la cambies.`

/** Para un profe: el link de la web en lugar del de la app. */
export const mensajeProfe = ({ nombre, email, temporal }: DatosAcceso) =>
  `Hola ${nombre}! Ya tenés tu acceso a Formio. Entrá acá ${URL_WEB} con ${email} y la contraseña ${temporal}. La primera vez te va a pedir que la cambies.`
