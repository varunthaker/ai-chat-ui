import type { ToolCall } from '@/features/agent'

export interface Citation {
  source: string
  pages?: string
  /** The matching passage, shown on hover. */
  excerpt?: string
}

interface SourceLike {
  source: unknown
  pages?: unknown
  text?: unknown
}

function isSourceLike(value: unknown): value is SourceLike {
  return typeof value === 'object' && value !== null && 'source' in value
}

/**
 * Sources cited by an answer, taken from tool results that follow the
 * convention `{ results: [{ source, pages?, text? }] }` (e.g. the policy
 * search). Generic on purpose: any agent's search tool using this shape gets
 * citation chips without UI changes. Duplicates (same source + pages) merge.
 */
export function extractCitations(toolCalls: ToolCall[] | undefined): Citation[] {
  const seen = new Map<string, Citation>()
  for (const call of toolCalls ?? []) {
    if (call.error || typeof call.result !== 'object' || call.result === null) continue
    const results = (call.result as { results?: unknown }).results
    if (!Array.isArray(results)) continue

    for (const item of results) {
      if (!isSourceLike(item) || typeof item.source !== 'string') continue
      const pages = item.pages == null ? undefined : String(item.pages)
      const key = `${item.source}|${pages ?? ''}`
      if (seen.has(key)) continue
      seen.set(key, {
        source: item.source,
        pages,
        excerpt: typeof item.text === 'string' ? item.text : undefined,
      })
    }
  }
  return [...seen.values()]
}
