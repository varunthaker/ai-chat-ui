/** A tool the agent used while answering. Rendered generically by the UI. */
export interface ToolCall {
  name: string
  args: Record<string, unknown>
  /** The tool's own output (usually JSON). */
  result: unknown
  /** True for failed attempts, which agents often retry with corrected arguments. */
  error: boolean
}

export interface AgentRequest {
  message: string
  /** The agent's conversation id from a previous reply; omit to start fresh. */
  conversationId?: string
}

export interface AgentReply {
  conversationId: string
  text: string
  toolCalls: ToolCall[]
}

/**
 * The only contract the UI depends on. Supporting a different agent means
 * writing another implementation of this interface -- no component changes.
 */
export interface AgentClient {
  send(request: AgentRequest, signal?: AbortSignal): Promise<AgentReply>
}
