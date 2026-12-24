import { Box, Drawer, useMediaQuery, useTheme } from '@mui/material'
import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { tokens } from '@/app/theme'
import { ApprovalsPage } from '@/features/approvals'
import { ChatPanel } from '@/features/chat'
import { ConversationSidebar } from '@/features/conversations/components'
import { DocumentsPage } from '@/features/documents'
import { env } from '@/lib/env'

/**
 * Sidebar + current page. On desktop the sidebar is always visible; on small
 * screens it becomes a drawer opened from the page header.
 */
export default function AppLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const openSidebar = () => setMobileOpen(true)

  return (
    <Box sx={{ display: 'flex', height: '100dvh', bgcolor: 'background.default' }}>
      <Drawer
        variant={isDesktop ? 'permanent' : 'temporary'}
        open={isDesktop || mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: { md: tokens.sidebarWidth },
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: tokens.sidebarWidth, boxSizing: 'border-box' },
        }}
      >
        <ConversationSidebar onNavigate={isDesktop ? undefined : () => setMobileOpen(false)} />
      </Drawer>

      <Routes>
        <Route path="/" element={<ChatPanel onOpenSidebar={openSidebar} />} />
        {env.enableDocuments && (
          <Route path="/documents" element={<DocumentsPage onOpenSidebar={openSidebar} />} />
        )}
        {env.enableApprovals && (
          <Route path="/approvals" element={<ApprovalsPage onOpenSidebar={openSidebar} />} />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Box>
  )
}
