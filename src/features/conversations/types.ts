import type { ToolCall } from '@/features/agent'

export type MessageRole = 'user' | 'assistant' | 'error'

export interface Message {
  id: string
  role: MessageRole
  content: string
  toolCalls?: ToolCall[]
  createdAt: number
}

export interface Conversation {
  id: string
  title: string
  /** Id the agent returned; sent back so it remembers earlier turns. */
  agentConversationId?: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export interface ConversationsState {
  conversations: Conversation[]
  activeId: string | null
}

export const DEFAULT_TITLE = 'New chat'
