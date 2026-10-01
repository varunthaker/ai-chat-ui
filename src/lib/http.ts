import { env } from './env'

/** A failed request. `status` is 0 when the server could not be reached at all. */
export class HttpError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

/** FastAPI errors arrive as {"detail": "..."} or {"detail": [{msg: ...}]}. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (body && typeof body === 'object' && 'detail' in body) {
      const { detail } = body as { detail: unknown }
      if (typeof detail === 'string') return detail
      if (Array.isArray(detail)) {
        return detail.map((d: { msg?: string }) => d.msg ?? JSON.stringify(d)).join('; ')
      }
    }
  } catch {
    // Not JSON -- fall back to the status line.
  }
  return `${response.status} ${response.statusText}`.trim()
}

/** fetch() against the agent backend: JSON in, JSON out, readable errors. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${env.agentUrl}${path}`, init)
  } catch (error) {
    if (init?.signal?.aborted) throw error
    throw new HttpError(`Cannot reach the backend at ${env.agentUrl}. Is it running?`, 0)
  }
  if (!response.ok) {
    throw new HttpError(await readErrorMessage(response), response.status)
  }
  return (await response.json()) as T
}
