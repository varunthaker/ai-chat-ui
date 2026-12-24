import { useQuery } from '@tanstack/react-query'
import { env } from '@/lib/env'
import { useSlow } from './useSlow'

export type BackendState = 'online' | 'degraded' | 'offline'

export interface BackendHealth {
  state: BackendState
  /** Human-readable detail for the tooltip. */
  detail: string
}

const CHECK_INTERVAL_MS = 30_000
/** A health check slower than this means the server is waking up (free host). */
const WAKING_AFTER_MS = 3_000

/**
 * GET /health. 200 = online; 503 = backend up but its database unreachable
 * (degraded); no response at all = offline. Never throws, so the query never
 * goes into an error state -- "offline" is a normal result here.
 */
async function checkHealth(): Promise<BackendHealth> {
  let response: Response
  try {
    response = await fetch(`${env.agentUrl}/health`)
  } catch {
    return { state: 'offline', detail: `No response from ${env.agentUrl}` }
  }
  if (response.ok) return { state: 'online', detail: `Connected to ${env.agentUrl}` }

  let reason = `${response.status} ${response.statusText}`
  try {
    const body = (await response.json()) as { error?: string }
    if (body.error) reason = body.error
  } catch {
    // keep the status line
  }
  return { state: 'degraded', detail: `Backend is up but not healthy: ${reason}` }
}

/**
 * Backend health, rechecked every 30 s and whenever the window regains focus.
 * `waking`: a check has been running for over 3 s -- the backend's free host
 * spins it down after 15 idle minutes and takes up to a minute to start it.
 */
export function useBackendHealth() {
  const query = useQuery({
    queryKey: ['health'],
    queryFn: checkHealth,
    refetchInterval: CHECK_INTERVAL_MS,
    refetchOnWindowFocus: true,
    retry: false,
  })
  const waking = useSlow(query.isFetching, WAKING_AFTER_MS)
  return { ...query, waking }
}
