type XanoGroup = 'auth' | 'events' | 'members' | 'study'

type RequestOptions = {
  method?: string
  body?: unknown
  headers?: Record<string, string>
  token?: string | null
  minIntervalMs?: number
}

const defaultMinIntervalMs = 1000
const queueState = new Map<string, Promise<unknown>>()
const lastRequestAt = new Map<string, number>()

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const enqueue = async <T>(key: string, task: () => Promise<T>, minIntervalMs: number) => {
  const previous = queueState.get(key) ?? Promise.resolve()
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      const lastAt = lastRequestAt.get(key) ?? 0
      const now = Date.now()
      const waitMs = Math.max(0, lastAt + minIntervalMs - now)
      if (waitMs > 0) {
        await sleep(waitMs)
      }
      lastRequestAt.set(key, Date.now())
      return task()
    })
  queueState.set(key, next)
  return next
}

export const xanoRequest = async <T>(
  group: XanoGroup,
  path: string,
  options: RequestOptions = {}
) => {
  const method = options.method ?? 'GET'
  const headers: Record<string, string> = {
    ...(options.headers ?? {}),
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  const init: RequestInit = {
    method,
    headers,
  }

  if (options.body !== undefined && method !== 'GET') {
    if (!headers['Content-Type']) {
      headers['Content-Type'] = 'application/json'
    }
    init.body = JSON.stringify(options.body)
  }

  const minIntervalMs = options.minIntervalMs ?? defaultMinIntervalMs
  return enqueue(
    'xano',
    async () => {
      const response = await fetch(`/api/xano/${group}/${path}`, init)
      const text = await response.text()
      let data: unknown = null

      if (text) {
        try {
          data = JSON.parse(text)
        } catch {
          data = text
        }
      }

      if (!response.ok) {
        const message =
          (data as { error?: string; message?: string } | null)?.error ??
          (data as { error?: string; message?: string } | null)?.message ??
          'Xano request failed'
        throw new Error(message)
      }

      return data as T
    },
    minIntervalMs
  )
}
