import { NextResponse, type NextRequest } from 'next/server'
import { leerSesion } from '@/lib/sesion'
import { redireccion } from '@/lib/rutas'

const COOKIE_SESION = 'fm_sesion'

export async function middleware(req: NextRequest) {
  const sesion = await leerSesion(req.cookies.get(COOKIE_SESION)?.value, process.env.SESSION_SECRET ?? '').catch(() => null)
  const destino = redireccion(req.nextUrl.pathname, sesion)
  if (!destino) return NextResponse.next()
  return NextResponse.redirect(new URL(destino, req.url))
}

export const config = {
  // Todo salvo el BFF (responde 401 por su cuenta), los assets de Next, /media y los archivos públicos.
  matcher: ['/((?!bff|_next/static|_next/image|media|brand|icon.svg|favicon.ico|robots.txt).*)'],
}
