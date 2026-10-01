import { useContext, useMemo } from 'react'
import {
  ConversationsActionsContext,
  ConversationsStateContext,
  type ConversationsActions,
} from './ConversationsProvider'
import type { Conversation } from './types'

function useConversationsState() {
  const value = useContext(ConversationsStateContext)
  if (!value) throw new Error('useConversations* must be used inside <ConversationsProvider>.')
  return value
}

export function useConversationActions(): ConversationsActions {
  const value = useContext(ConversationsActionsContext)
  if (!value) throw new Error('useConversationActions must be used inside <ConversationsProvider>.')
  return value
}

export function useActiveConversation(): {
  conversation: Conversation | null
  isPending: boolean
} {
  const { conversations, activeId, pendingIds } = useConversationsState()
  const conversation = conversations.find((c) => c.id === activeId) ?? null
  return { conversation, isPending: conversation ? pendingIds.has(conversation.id) : false }
}

/** All conversations, most recently active first, for the sidebar. */
export function useConversationList(): { conversations: Conversation[]; activeId: string | null } {
  const { conversations, activeId } = useConversationsState()
  const sorted = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations],
  )
  return { conversations: sorted, activeId }
}
