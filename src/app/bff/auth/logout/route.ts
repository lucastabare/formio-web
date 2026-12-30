import { NextResponse, type NextRequest } from 'next/server'
import { llamarApi } from '@/lib/servidor/api'
import { borrarCookies, COOKIE_ACCESO, COOKIE_REFRESH } from '@/lib/servidor/cookies'

export async function POST(req: NextRequest) {
  const refresh = req.cookies.get(COOKIE_REFRESH)?.value
  if (refresh) {
    await llamarApi('/api/auth/logout', {
      method: 'POST',
      token: req.cookies.get(COOKIE_ACCESO)?.value,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    }).catch(() => undefined)
  }

  const salida = NextResponse.json({ success: true, data: null, error: null })
  borrarCookies(salida)
  return salida
}
