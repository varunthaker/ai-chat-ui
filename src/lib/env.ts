function readString(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  const normalized = value?.trim().toLowerCase()
  if (normalized === 'true') return true
  if (normalized === 'false') return false
  return fallback
}

export const env = {
  /** Agent backend base URL. Trailing slash stripped so paths concatenate cleanly. */
  agentUrl: readString(import.meta.env.VITE_AGENT_URL, 'http://127.0.0.1:8000').replace(/\/+$/, ''),
  appName: readString(import.meta.env.VITE_APP_NAME, 'Inventory Assistant'),
  /** Documents page (needs the backend's /documents endpoints). Off for agents without RAG. */
  enableDocuments: readBoolean(import.meta.env.VITE_ENABLE_DOCUMENTS, true),
  /** Approvals page (needs the backend's /purchase-orders endpoints). */
  enableApprovals: readBoolean(import.meta.env.VITE_ENABLE_APPROVALS, true),
} as const
