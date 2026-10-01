import { createHttpAgentClient } from './httpAgentClient'

export type { AgentClient, AgentReply, AgentRequest, ToolCall } from './types'

/** The agent this app talks to (at VITE_AGENT_URL). Swap the implementation here to use another agent. */
export const agentClient = createHttpAgentClient()
