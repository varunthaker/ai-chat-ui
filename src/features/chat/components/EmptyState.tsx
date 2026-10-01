import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { Box, ButtonBase, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { agentProfile } from '@/app/agentProfile'
import { tokens } from '@/app/theme'
import AssistantOrb from '@/components/common/AssistantOrb'

interface EmptyStateProps {
  /** The input box, shown centred under the greeting (as in ChatGPT / Claude). */
  composer: ReactNode
  onSuggestion: (prompt: string) => void
  disabled?: boolean
}

export default function EmptyState({ composer, onSuggestion, disabled }: EmptyStateProps) {
  return (
    <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2, md: 3 } }}>
      <Stack
        sx={{
          minHeight: '100%',
          maxWidth: tokens.contentWidth,
          mx: 'auto',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          // Sit slightly above the true centre, where the eye expects it.
          pt: 4,
          pb: { xs: 6, md: 12 },
        }}
      >
        <AssistantOrb size={64} />
        <Typography color="text.secondary" sx={{ mt: 2.5, fontSize: 14 }}>
          {agentProfile.name}
        </Typography>
        <Typography
          component="h1"
          sx={{ mt: 0.5, fontSize: { xs: 26, md: 30 }, fontWeight: 600, letterSpacing: '-0.02em' }}
        >
          How can I help?
        </Typography>

        <Box sx={{ width: '100%', mt: 3.5, textAlign: 'left' }}>{composer}</Box>

        <Box
          sx={{
            mt: 2.5,
            maxWidth: 600,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 1,
          }}
        >
          {agentProfile.suggestions.map(({ label, prompt }) => (
            <ButtonBase
              key={label}
              disabled={disabled}
              onClick={() => onSuggestion(prompt)}
              title={prompt}
              sx={{
                gap: 0.75,
                px: 1.5,
                py: 0.875,
                borderRadius: 999,
                fontSize: 13,
                color: tokens.color.textSecondary,
                bgcolor: tokens.color.surface,
                border: 1,
                borderColor: 'divider',
                transition: 'border-color 120ms, color 120ms',
                '&:hover, &.Mui-focusVisible': {
                  borderColor: tokens.color.borderStrong,
                  color: 'text.primary',
                },
              }}
            >
              {label}
              <ArrowForwardRoundedIcon sx={{ fontSize: 14, opacity: 0.6 }} />
            </ButtonBase>
          ))}
        </Box>
      </Stack>
    </Box>
  )
}
