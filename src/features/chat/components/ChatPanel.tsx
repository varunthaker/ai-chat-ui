import AddRoundedIcon from '@mui/icons-material/AddRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import { useState } from 'react'
import { agentProfile } from '@/app/agentProfile'
import { tokens } from '@/app/theme'
import PageHeader from '@/components/layout/PageHeader'
import CapabilitiesDialog from '@/features/capabilities/CapabilitiesDialog'
import { useActiveConversation, useConversationActions } from '@/features/conversations'
import Composer from './Composer'
import EmptyState from './EmptyState'
import MessageList from './MessageList'

interface ChatPanelProps {
  onOpenSidebar: () => void
}

/** The right-hand side: header, then either the greeting or the messages, plus the input. */
export default function ChatPanel({ onOpenSidebar }: ChatPanelProps) {
  const { conversation, isPending } = useActiveConversation()
  const { sendMessage, createConversation } = useConversationActions()
  const [capabilitiesOpen, setCapabilitiesOpen] = useState(false)

  const send = (text: string) => {
    void sendMessage(text)
  }

  const hasMessages = Boolean(conversation?.messages.length)

  // One input box, placed by the layout: centred under the greeting in an
  // empty chat, at the bottom once the conversation has started.
  const composer = (
    <Composer onSend={send} disabled={isPending} resetKey={conversation?.id ?? null} />
  )

  return (
    <Stack
      component="main"
      sx={{
        flex: 1,
        minWidth: 0,
        height: '100%',
        position: 'relative',
        bgcolor: 'background.default',
        // Soft glow at the bottom; content sits above it.
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 'auto 0 0 0',
          height: '55%',
          background: tokens.chatGlow,
          pointerEvents: 'none',
        },
        '& > *': { position: 'relative' },
      }}
    >
      <PageHeader
        title={hasMessages && conversation ? conversation.title : agentProfile.name}
        subtitle={hasMessages ? agentProfile.name : undefined}
        onOpenSidebar={onOpenSidebar}
        actions={
          <>
            <Tooltip title="What can this assistant do?">
              <IconButton
                aria-label="What can this assistant do?"
                onClick={() => setCapabilitiesOpen(true)}
                sx={{ color: 'text.secondary' }}
              >
                <InfoOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="New chat">
              <IconButton
                aria-label="New chat"
                onClick={createConversation}
                sx={{ color: 'text.secondary' }}
              >
                <AddRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        }
      />
      {conversation && hasMessages ? (
        <>
          <MessageList messages={conversation.messages} isPending={isPending} />
          <Box sx={{ px: { xs: 2, md: 3 }, pt: 1, pb: 1.5 }}>
            <Box sx={{ maxWidth: tokens.contentWidth, mx: 'auto' }}>
              {composer}
              <Typography
                sx={{ mt: 1.25, fontSize: 11.5, color: 'text.secondary', textAlign: 'center' }}
              >
                {agentProfile.disclaimer}
              </Typography>
            </Box>
          </Box>
        </>
      ) : (
        <EmptyState composer={composer} onSuggestion={send} disabled={isPending} />
      )}
      <CapabilitiesDialog open={capabilitiesOpen} onClose={() => setCapabilitiesOpen(false)} />
    </Stack>
  )
}
