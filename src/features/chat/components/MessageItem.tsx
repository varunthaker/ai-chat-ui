import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import { Box, Stack, Typography } from '@mui/material'
import { memo, useMemo } from 'react'
import { tokens } from '@/app/theme'
import AssistantOrb from '@/components/common/AssistantOrb'
import type { Message } from '@/features/conversations'
import { extractCitations } from '../citations'
import MarkdownContent from './MarkdownContent'
import SourceList from './SourceList'

function MessageItem({ message }: { message: Message }) {
  switch (message.role) {
    case 'user':
      return <UserMessage message={message} />
    case 'assistant':
      return <AssistantMessage message={message} />
    case 'error':
      return <ErrorMessage message={message} />
  }
}

/** The user's message: a quiet bubble on the right. */
function UserMessage({ message }: { message: Message }) {
  return (
    <Box
      sx={{
        alignSelf: 'flex-end',
        maxWidth: { xs: '88%', md: '75%' },
        px: 1.75,
        py: 1.25,
        borderRadius: '14px 14px 4px 14px',
        bgcolor: tokens.color.userBubble,
      }}
    >
      <Typography
        sx={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
      >
        {message.content}
      </Typography>
    </Box>
  )
}

/** The agent's reply: no bubble, just content next to the orb. */
function AssistantMessage({ message }: { message: Message }) {
  const citations = useMemo(() => extractCitations(message.toolCalls), [message.toolCalls])
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <AssistantOrb />
      <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
        <MarkdownContent text={message.content} />
        <SourceList citations={citations} />
      </Box>
    </Stack>
  )
}

/** A failed request: a quiet inline note in the reply's place, not a loud box. */
function ErrorMessage({ message }: { message: Message }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <AssistantOrb />
      <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', pt: 0.5, minWidth: 0 }}>
        <ErrorOutlineRoundedIcon sx={{ fontSize: 16, mt: '2px', color: tokens.color.error }} />
        <Typography sx={{ fontSize: 13.5, lineHeight: 1.5, color: tokens.color.errorText }}>
          {message.content}
        </Typography>
      </Stack>
    </Stack>
  )
}

// Memoised: earlier messages never change, so they skip re-rendering.
export default memo(MessageItem)
