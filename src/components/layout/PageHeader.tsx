import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import { IconButton, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  /** Buttons on the right. */
  actions?: ReactNode
  /** Shown only on small screens, where the sidebar is a drawer. */
  onOpenSidebar: () => void
}

/** Top bar shared by every page. */
export default function PageHeader({ title, subtitle, actions, onOpenSidebar }: PageHeaderProps) {
  return (
    <Stack
      component="header"
      direction="row"
      spacing={1}
      sx={{
        alignItems: 'center',
        height: 54,
        flexShrink: 0,
        px: { xs: 1, md: 2.75 },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <IconButton
        aria-label="Open navigation"
        onClick={onOpenSidebar}
        sx={{ display: { md: 'none' }, color: 'text.secondary' }}
      >
        <MenuRoundedIcon fontSize="small" />
      </IconButton>
      <Stack direction="row" spacing={1} sx={{ flex: 1, minWidth: 0, alignItems: 'baseline' }}>
        <Typography component="h1" sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
          {title}
        </Typography>
        {subtitle && (
          <Typography
            sx={{ fontSize: 12, color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}
            noWrap
          >
            {subtitle}
          </Typography>
        )}
      </Stack>
      {actions}
    </Stack>
  )
}
