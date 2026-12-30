import type { NextRequest } from 'next/server'
import { leerEnvelope } from '@/lib/servidor/api'
import { actualizarSesion, enviarConSesion } from '@/lib/servidor/proxy'

interface Yo {
  usuario: { id: string; nombre: string; apellido: string; email: string; telefono: string | null }
  roles: string[]
  debeCambiarPassword: boolean
}

export async function GET(req: NextRequest) {
  return enviarConSesion(req, '/api/auth/yo')
}

/** Edita los datos propios y actualiza el nombre en la cookie de sesión (topbar y menú del usuario). */
export async function PUT(req: NextRequest) {
  const salida = await enviarConSesion(req, '/api/auth/yo', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: await req.text(),
  })
  if (!salida.ok) return salida
  const yo = (await leerEnvelope<Yo>(salida.clone()))?.data
  if (yo) await actualizarSesion(req, salida, { nombre: yo.usuario.nombre, apellido: yo.usuario.apellido, email: yo.usuario.email })
  return salida
}
