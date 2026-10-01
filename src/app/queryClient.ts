import { QueryClient } from '@tanstack/react-query'

/** Server state (documents, tools, health). Chat messages live in ConversationsProvider. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})
