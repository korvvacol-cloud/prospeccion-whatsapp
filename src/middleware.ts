import { NextResponse, type NextRequest } from 'next/server'

/**
 * Con APP_MODE=sistema (proyecto público para clínicas) solo se sirve el
 * sistema KORVA: cualquier otra ruta (el CRM interno) redirige a /sistema.
 */
const ALLOWED = ['/sistema', '/api/sistema', '/korva-logotipo.png', '/favicon.ico']

export function middleware(request: NextRequest) {
  if (process.env.APP_MODE !== 'sistema') return NextResponse.next()
  const { pathname, search } = request.nextUrl
  if (ALLOWED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = '/sistema'
  url.search = search
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
