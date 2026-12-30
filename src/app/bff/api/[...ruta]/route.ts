import { type NextRequest } from 'next/server'
import { errorJson } from '@/lib/servidor/api'
import { enviarConSesion, sesionDe } from '@/lib/servidor/proxy'
import { esLlamadaSoloAdmin } from '@/lib/rutas'
import { esAdmin, puedeEntrarWeb } from '@/lib/roles'

type Contexto = { params: Promise<{ ruta: string[] }> }

/** Proxy genérico: /bff/api/<ruta> → API /api/<ruta> con la sesión de las cookies. */
async function reenviar(req: NextRequest, { params }: Contexto) {
  const { ruta } = await params
  const rutaApi = `/api/${ruta.map(encodeURIComponent).join('/')}`
  const sesion = await sesionDe(req)
  if (!sesion) return errorJson(401, 'SESION_VENCIDA', 'Tu sesión venció. Volvé a entrar.')
  if (!puedeEntrarWeb(sesion.roles)) return errorJson(403, 'SIN_PERMISO', 'No tenés acceso a la web.')
  if (!esAdmin(sesion.roles) && esLlamadaSoloAdmin(req.method, rutaApi, req.nextUrl.searchParams)) {
    return errorJson(403, 'SIN_PERMISO', 'Esa acción es solo para administradores.')
  }

  const conCuerpo = req.method !== 'GET' && req.method !== 'HEAD'
  const encabezados: Record<string, string> = {}
  const tipo = req.headers.get('content-type')
  if (conCuerpo && tipo) encabezados['Content-Type'] = tipo
  return enviarConSesion(req, `${rutaApi}${req.nextUrl.search}`, {
    method: req.method,
    headers: encabezados,
    body: conCuerpo ? await req.arrayBuffer() : undefined,
  })
}

export const GET = reenviar
export const POST = reenviar
export const PUT = reenviar
export const DELETE = reenviar
