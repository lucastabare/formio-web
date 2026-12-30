import { NextResponse, type NextRequest } from 'next/server'
import { sesionDe } from '@/lib/servidor/proxy'

export async function GET(req: NextRequest) {
  const sesion = await sesionDe(req)
  return NextResponse.json({ success: Boolean(sesion), data: sesion, error: null }, { status: sesion ? 200 : 401 })
}
