import { NextResponse, type NextRequest } from 'next/server'
import { errorJson, leerEnvelope, llamarApi } from '@/lib/servidor/api'
import { guardarTokens, type TokensApi } from '@/lib/servidor/cookies'
import { MENSAJE_SOLO_ALUMNO, puedeEntrarWeb } from '@/lib/roles'

export async function POST(req: NextRequest) {
  const cuerpo = await req.text()
  const respuesta = await llamarApi('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // El rate limit por IP de la API tiene que ver la IP del navegador, no la del BFF.
      'X-Forwarded-For': req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? '',
    },
    body: cuerpo,
  })
  const envelope = await leerEnvelope<TokensApi>(respuesta)
  if (!respuesta.ok || !envelope?.data) {
    return NextResponse.json(envelope ?? { success: false, data: null, error: { code: 'API_NO_DISPONIBLE', message: 'No pudimos conectar con Formio.' } }, {
      status: respuesta.ok ? 502 : respuesta.status,
    })
  }

  const tokens = envelope.data
  if (!puedeEntrarWeb(tokens.roles)) {
    // Un alumno no entra a la web: se revoca el refresh que se acaba de emitir.
    await llamarApi('/api/auth/logout', {
      method: 'POST',
      token: tokens.accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    }).catch(() => undefined)
    return errorJson(403, 'SOLO_ALUMNO', MENSAJE_SOLO_ALUMNO)
  }

  const salida = NextResponse.json({ success: true, data: { debeCambiarPassword: tokens.debeCambiarPassword }, error: null })
  await guardarTokens(salida, tokens)
  return salida
}
