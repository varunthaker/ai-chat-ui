import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { agentClient } from '@/features/agent'
import { createId } from '@/lib/id'
import { conversationsReducer } from './reducer'
import { loadConversations, saveConversations } from './storage'
import { DEFAULT_TITLE, type Conversation, type ConversationsState, type Message } from './types'

export interface ConversationsActions {
  /** Start a new conversation (reuses the current one if it is still empty). */
  createConversation: () => void
  selectConversation: (id: string) => void
  renameConversation: (id: string, title: string) => void
  deleteConversation: (id: string) => void
  /** Send a message in the active conversation, creating one if needed. */
  sendMessage: (text: string) => Promise<void>
}

interface ConversationsStateValue extends ConversationsState {
  /** Conversations waiting for an agent reply. Not persisted. */
  pendingIds: ReadonlySet<string>
}

// State and actions are separate contexts so components that only trigger
// actions (buttons, the composer) don't re-render on every state change.
export const ConversationsStateContext = createContext<ConversationsStateValue | null>(null)
export const ConversationsActionsContext = createContext<ConversationsActions | null>(null)

function newConversation(): Conversation {
  const now = Date.now()
  return { id: createId(), title: DEFAULT_TITLE, messages: [], createdAt: now, updatedAt: now }
}

function newMessage(role: Message['role'], content: string, extra?: Partial<Message>): Message {
  return { id: createId(), role, content, createdAt: Date.now(), ...extra }
}

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(conversationsReducer, undefined, loadConversations)
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set())

  // Actions read the latest state through a ref, so they can stay stable
  // (no re-creation on every message) without reading stale values.
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
    saveConversations(state)
  }, [state])

  const setPending = useCallback((id: string, pending: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const createConversation = useCallback(() => {
    const { conversations, activeId } = stateRef.current
    const active = conversations.find((c) => c.id === activeId)
    if (active && active.messages.length === 0) return
    dispatch({ type: 'create', conversation: newConversation() })
  }, [])

  const selectConversation = useCallback((id: string) => dispatch({ type: 'select', id }), [])

  const renameConversation = useCallback(
    (id: string, title: string) => dispatch({ type: 'rename', id, title }),
    [],
  )

  const deleteConversation = useCallback((id: string) => dispatch({ type: 'delete', id }), [])

  const sendMessage = useCallback(
    async (text: string) => {
      const content = text.trim()
      if (!content) return

      let conversation = stateRef.current.conversations.find(
        (c) => c.id === stateRef.current.activeId,
      )
      if (!conversation) {
        conversation = newConversation()
        dispatch({ type: 'create', conversation })
      }
      const { id, agentConversationId } = conversation

      dispatch({ type: 'addMessage', id, message: newMessage('user', content) })
      setPending(id, true)
      try {
        const reply = await agentClient.send({
          message: content,
          conversationId: agentConversationId,
        })
        dispatch({ type: 'setAgentConversationId', id, agentConversationId: reply.conversationId })
        dispatch({
          type: 'addMessage',
          id,
          message: newMessage('assistant', reply.text, { toolCalls: reply.toolCalls }),
        })
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        dispatch({ type: 'addMessage', id, message: newMessage('error', reason) })
      } finally {
        setPending(id, false)
      }
    },
    [setPending],
  )

  const actions = useMemo<ConversationsActions>(
    () => ({
      createConversation,
      selectConversation,
      renameConversation,
      deleteConversation,
      sendMessage,
    }),
    [createConversation, selectConversation, renameConversation, deleteConversation, sendMessage],
  )

  const stateValue = useMemo(() => ({ ...state, pendingIds }), [state, pendingIds])

  return (
    <ConversationsActionsContext.Provider value={actions}>
      <ConversationsStateContext.Provider value={stateValue}>
        {children}
      </ConversationsStateContext.Provider>
    </ConversationsActionsContext.Provider>
  )
}
