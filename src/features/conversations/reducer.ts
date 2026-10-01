import { DEFAULT_TITLE, type Conversation, type ConversationsState, type Message } from './types'

const TITLE_MAX_LENGTH = 48

export type ConversationsAction =
  | { type: 'create'; conversation: Conversation }
  | { type: 'select'; id: string }
  | { type: 'rename'; id: string; title: string }
  | { type: 'delete'; id: string }
  | { type: 'addMessage'; id: string; message: Message }
  | { type: 'setAgentConversationId'; id: string; agentConversationId: string }

function titleFrom(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  return oneLine.length > TITLE_MAX_LENGTH ? `${oneLine.slice(0, TITLE_MAX_LENGTH - 1)}…` : oneLine
}

function updateConversation(
  state: ConversationsState,
  id: string,
  update: (conversation: Conversation) => Conversation,
): ConversationsState {
  return {
    ...state,
    conversations: state.conversations.map((c) => (c.id === id ? update(c) : c)),
  }
}

export function conversationsReducer(
  state: ConversationsState,
  action: ConversationsAction,
): ConversationsState {
  switch (action.type) {
    case 'create':
      return {
        conversations: [action.conversation, ...state.conversations],
        activeId: action.conversation.id,
      }

    case 'select':
      return { ...state, activeId: action.id }

    case 'rename': {
      const title = action.title.trim()
      if (!title) return state
      return updateConversation(state, action.id, (c) => ({ ...c, title }))
    }

    case 'delete': {
      const conversations = state.conversations.filter((c) => c.id !== action.id)
      const activeId =
        state.activeId === action.id ? (conversations[0]?.id ?? null) : state.activeId
      return { conversations, activeId }
    }

    case 'addMessage':
      return updateConversation(state, action.id, (c) => ({
        ...c,
        // The first question names the conversation, unless the user renamed it.
        title:
          c.title === DEFAULT_TITLE && action.message.role === 'user'
            ? titleFrom(action.message.content)
            : c.title,
        messages: [...c.messages, action.message],
        updatedAt: action.message.createdAt,
      }))

    case 'setAgentConversationId':
      return updateConversation(state, action.id, (c) => ({
        ...c,
        agentConversationId: action.agentConversationId,
      }))
  }
}
