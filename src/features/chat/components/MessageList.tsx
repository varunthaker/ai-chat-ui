import { Box, Stack } from '@mui/material'
import { useEffect, useRef } from 'react'
import { tokens } from '@/app/theme'
import type { Message } from '@/features/conversations'
import MessageItem from './MessageItem'
import TypingIndicator from './TypingIndicator'

interface MessageListProps {
  messages: Message[]
  isPending: boolean
}

export default function MessageList({ messages, isPending }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  // Keep the newest message (or the thinking indicator) in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, isPending])

  return (
    // Gutters on the scroll container, width on the column: same split as the
    // composer, so messages and input share the exact same edges.
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2, md: 3 } }} role="log" aria-live="polite">
      <Stack spacing={3} sx={{ maxWidth: tokens.contentWidth, mx: 'auto', pt: 4, pb: 3 }}>
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
        {isPending && <TypingIndicator />}
        <div ref={endRef} />
      </Stack>
    </Box>
  )
}
