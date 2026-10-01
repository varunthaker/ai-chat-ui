import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import DriveFileRenameOutlineRoundedIcon from '@mui/icons-material/DriveFileRenameOutlineRounded'
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded'
import {
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material'
import { memo, useState, type MouseEvent } from 'react'
import { tokens } from '@/app/theme'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import type { Conversation } from '../types'
import RenameDialog from './RenameDialog'

interface ConversationListItemProps {
  conversation: Conversation
  selected: boolean
  onSelect: (id: string) => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
}

function ConversationListItem({
  conversation,
  selected,
  onSelect,
  onRename,
  onDelete,
}: ConversationListItemProps) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [dialog, setDialog] = useState<'rename' | 'delete' | null>(null)

  const openMenu = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
  }

  const openDialog = (which: 'rename' | 'delete') => {
    setMenuAnchor(null)
    setDialog(which)
  }

  return (
    <>
      <ListItem
        disablePadding
        // Options button shows on hover / keyboard focus on desktop, always on touch.
        sx={{
          '&:hover .conversation-actions, &:focus-within .conversation-actions': { opacity: 1 },
        }}
        secondaryAction={
          <IconButton
            className="conversation-actions"
            edge="end"
            size="small"
            aria-label={`Options for ${conversation.title}`}
            onClick={openMenu}
            sx={{
              opacity: { xs: 1, md: selected || menuAnchor ? 1 : 0 },
              transition: 'opacity 120ms',
            }}
          >
            <MoreHorizRoundedIcon fontSize="small" />
          </IconButton>
        }
      >
        <ListItemButton
          selected={selected}
          onClick={() => onSelect(conversation.id)}
          // The active chat gets a thin accent bar on its left edge.
          sx={{
            pr: 5,
            py: 0.75,
            mb: 0.25,
            boxShadow: selected ? `inset 2px 0 0 ${tokens.color.accent}` : 'none',
          }}
        >
          <ListItemText
            primary={conversation.title}
            slotProps={{
              primary: {
                noWrap: true,
                title: conversation.title,
                sx: {
                  fontSize: 13,
                  fontWeight: selected ? 500 : 400,
                  color: selected ? 'text.primary' : tokens.color.textSecondary,
                },
              },
            }}
          />
        </ListItemButton>
      </ListItem>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => openDialog('rename')}>
          <ListItemIcon>
            <DriveFileRenameOutlineRoundedIcon fontSize="small" />
          </ListItemIcon>
          Rename
        </MenuItem>
        <MenuItem onClick={() => openDialog('delete')} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineRoundedIcon fontSize="small" />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>

      <RenameDialog
        open={dialog === 'rename'}
        initialTitle={conversation.title}
        onRename={(title) => onRename(conversation.id, title)}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete conversation?"
        description={`"${conversation.title}" will be removed from this browser. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => onDelete(conversation.id)}
        onClose={() => setDialog(null)}
      />
    </>
  )
}

// Memoised: the list re-renders on every new message, most items don't change.
export default memo(ConversationListItem)
