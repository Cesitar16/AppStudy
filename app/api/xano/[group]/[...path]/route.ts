import { NextResponse } from 'next/server'

type RouteParams = {
  params: Promise<{
    group: string
    path?: string[]
  }>
}

const baseUrlMap: Record<string, string | undefined> = {
  auth: process.env.XANO_AUTH_BASE_URL,
  events: process.env.XANO_EVENTS_BASE_URL,
  members: process.env.XANO_MEMBERS_BASE_URL,
  study: process.env.XANO_STUDY_BASE_URL,
}

const buildTargetUrl = (req: Request, params: { group: string; path?: string[] }) => {
  const baseUrl = baseUrlMap[params.group]
  if (!baseUrl) return null

  const path = params.path?.join('/') ?? ''
  const search = new URL(req.url).search
  return `${baseUrl}/${path}${search}`
}

const proxyRequest = async (req: Request, params: { group: string; path?: string[] }) => {
  const targetUrl = buildTargetUrl(req, params)
  if (!targetUrl) {
    return NextResponse.json({ error: 'Unknown Xano group' }, { status: 404 })
  }

  const headers: Record<string, string> = {}
  const authHeader = req.headers.get('authorization')
  const contentType = req.headers.get('content-type')

  if (authHeader) {
    headers.Authorization = authHeader
  }

  if (contentType) {
    headers['Content-Type'] = contentType
  }

  const method = req.method.toUpperCase()
  const body = method === 'GET' || method === 'HEAD' ? undefined : await req.text()

  const response = await fetch(targetUrl, {
    method,
    headers,
    body,
  })

  const responseText = await response.text()
  const responseHeaders: HeadersInit = {
    'Content-Type': response.headers.get('content-type') ?? 'application/json',
  }

  return new NextResponse(responseText, {
    status: response.status,
    headers: responseHeaders,
  })
}

export async function GET(req: Request, ctx: RouteParams) {
  const params = await ctx.params
  return proxyRequest(req, params)
}

export async function POST(req: Request, ctx: RouteParams) {
  const params = await ctx.params
  return proxyRequest(req, params)
}

export async function PATCH(req: Request, ctx: RouteParams) {
  const params = await ctx.params
  return proxyRequest(req, params)
}

export async function DELETE(req: Request, ctx: RouteParams) {
  const params = await ctx.params
  return proxyRequest(req, params)
}

export async function PUT(req: Request, ctx: RouteParams) {
  const params = await ctx.params
  return proxyRequest(req, params)
}
