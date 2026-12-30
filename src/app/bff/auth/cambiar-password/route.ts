import { NextResponse, type NextRequest } from 'next/server'
import { leerEnvelope } from '@/lib/servidor/api'
import { guardarTokens, type TokensApi } from '@/lib/servidor/cookies'
import { enviarConSesion } from '@/lib/servidor/proxy'

/** Cambia la contraseña y guarda los tokens nuevos (la sesión deja de pedir el cambio). */
export async function POST(req: NextRequest) {
  const respuesta = await enviarConSesion(req, '/api/auth/cambiar-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: await req.text(),
  })
  if (!respuesta.ok) return respuesta

  const envelope = await leerEnvelope<TokensApi>(respuesta.clone())
  if (!envelope?.data) return respuesta
  const salida = NextResponse.json({ success: true, data: null, error: null })
  await guardarTokens(salida, envelope.data)
  return salida
}
