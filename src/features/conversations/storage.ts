import type { ConversationsState } from './types'

// Bump the version if the stored shape changes incompatibly.
const STORAGE_KEY = 'ai-assist-chat-ui:conversations:v1'

const EMPTY_STATE: ConversationsState = { conversations: [], activeId: null }

/**
 * Conversations live in this browser only. Storage can be unavailable
 * (private mode, blocked site data) or corrupted, so every access is guarded
 * and the app falls back to an empty state instead of crashing.
 */
export function loadConversations(): ConversationsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as Partial<ConversationsState>
    if (!Array.isArray(parsed.conversations)) return EMPTY_STATE
    return {
      conversations: parsed.conversations,
      activeId: typeof parsed.activeId === 'string' ? parsed.activeId : null,
    }
  } catch {
    return EMPTY_STATE
  }
}

export function saveConversations(state: ConversationsState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Quota exceeded or storage blocked: keep working in memory.
  }
}
