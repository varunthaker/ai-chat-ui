import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import {
  Box,
  Button,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { agentProfile } from '@/app/agentProfile'
import { tokens } from '@/app/theme'
import AssistantOrb from '@/components/common/AssistantOrb'
import BackendStatus from '@/features/status/BackendStatus'
import { env } from '@/lib/env'
import { useConversationActions, useConversationList } from '../hooks'
import ConversationListItem from './ConversationListItem'

interface ConversationSidebarProps {
  /** Called after a navigation action, e.g. to close the mobile drawer. */
  onNavigate?: () => void
}

export default function ConversationSidebar({ onNavigate }: ConversationSidebarProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { conversations, activeId } = useConversationList()
  const { createConversation, selectConversation, renameConversation, deleteConversation } =
    useConversationActions()

  const onChatPage = pathname === '/'

  const goTo = (path: string) => {
    navigate(path)
    onNavigate?.()
  }

  const handleNew = () => {
    createConversation()
    goTo('/')
  }

  const handleSelect = (id: string) => {
    selectConversation(id)
    goTo('/')
  }

  return (
    <Stack component="nav" aria-label="Main" sx={{ height: '100%', px: 1.5, pt: 2, pb: 1.5 }}>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', px: 0.75, pb: 2 }}>
        <AssistantOrb />
        <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>
          {agentProfile.name}
        </Typography>
      </Stack>

      <Button
        fullWidth
        startIcon={<AddRoundedIcon />}
        onClick={handleNew}
        sx={{
          justifyContent: 'flex-start',
          px: 1.5,
          py: 1,
          color: 'text.primary',
          bgcolor: tokens.color.surface,
          border: 1,
          borderColor: 'divider',
          '&:hover': { bgcolor: tokens.color.hover, borderColor: tokens.color.borderStrong },
        }}
      >
        New chat
      </Button>

      {(env.enableDocuments || env.enableApprovals) && (
        <List dense disablePadding sx={{ mt: 1.5 }}>
          <NavItem
            icon={<ChatBubbleOutlineRoundedIcon />}
            label="Chats"
            selected={onChatPage}
            onClick={() => goTo('/')}
          />
          {env.enableApprovals && (
            <NavItem
              icon={<FactCheckOutlinedIcon />}
              label="Approvals"
              selected={pathname === '/approvals'}
              onClick={() => goTo('/approvals')}
            />
          )}
          {env.enableDocuments && (
            <NavItem
              icon={<DescriptionOutlinedIcon />}
              label="Documents"
              selected={pathname === '/documents'}
              onClick={() => goTo('/documents')}
            />
          )}
        </List>
      )}

      <Typography
        sx={{
          px: 1,
          pt: 2.5,
          pb: 0.75,
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'text.secondary',
        }}
      >
        Conversations
      </Typography>

      <Box sx={{ flex: 1, overflowY: 'auto', mx: -0.5, px: 0.5 }}>
        {conversations.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ px: 1, py: 1 }}>
            No conversations yet.
          </Typography>
        ) : (
          <List dense disablePadding>
            {conversations.map((conversation) => (
              <ConversationListItem
                key={conversation.id}
                conversation={conversation}
                // Highlight the open chat only while the chat page is shown.
                selected={onChatPage && conversation.id === activeId}
                onSelect={handleSelect}
                onRename={renameConversation}
                onDelete={deleteConversation}
              />
            ))}
          </List>
        )}
      </Box>

      <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider', mx: -0.5 }}>
        <BackendStatus />
      </Box>
    </Stack>
  )
}

interface NavItemProps {
  icon: ReactNode
  label: string
  selected: boolean
  onClick: () => void
}

function NavItem({ icon, label, selected, onClick }: NavItemProps) {
  return (
    <ListItemButton
      selected={selected}
      onClick={onClick}
      aria-current={selected ? 'page' : undefined}
      sx={{ py: 0.75, mb: 0.25 }}
    >
      <ListItemIcon
        sx={{
          minWidth: 30,
          color: selected ? 'primary.main' : 'text.secondary',
          '& svg': { fontSize: 18 },
        }}
      >
        {icon}
      </ListItemIcon>
      <ListItemText
        primary={label}
        slotProps={{
          primary: {
            sx: {
              fontSize: 13,
              fontWeight: selected ? 500 : 400,
              color: selected ? 'text.primary' : tokens.color.textSecondary,
            },
          },
        }}
      />
    </ListItemButton>
  )
}
