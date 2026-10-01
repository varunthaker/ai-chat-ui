import { request } from '@/lib/http'
import type { AgentClient, ToolCall } from './types'

/** Wire format of POST /chat on the agent backend. */
interface ChatResponseBody {
  conversation_id: string
  reply: string
  tool_calls?: Array<{
    name: string
    args?: Record<string, unknown>
    result?: unknown
    error?: boolean
  }>
}

function toToolCall(raw: NonNullable<ChatResponseBody['tool_calls']>[number]): ToolCall {
  return {
    name: raw.name,
    args: raw.args ?? {},
    result: raw.result ?? null,
    error: raw.error ?? false,
  }
}

/** AgentClient for backends exposing POST /chat with the contract above. */
export function createHttpAgentClient(): AgentClient {
  return {
    async send({ message, conversationId }, signal) {
      const body = await request<ChatResponseBody>('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, conversation_id: conversationId }),
        signal,
      })
      return {
        conversationId: body.conversation_id,
        text: body.reply,
        toolCalls: (body.tool_calls ?? []).map(toToolCall),
      }
    },
  }
}
