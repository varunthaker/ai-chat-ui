import { Box, Stack, keyframes } from '@mui/material'
import { tokens } from '@/app/theme'
import AssistantOrb from '@/components/common/AssistantOrb'

const shimmer = keyframes`
  to { background-position: -200% 0; }
`

/** "Thinking…" with a light sweeping across the text while the agent works. */
export default function TypingIndicator() {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }} role="status">
      <AssistantOrb />
      <Box
        component="span"
        sx={{
          fontSize: 13,
          background: `linear-gradient(90deg, ${tokens.color.muted} 0%, ${tokens.color.text} 50%, ${tokens.color.muted} 100%)`,
          backgroundSize: '200% 100%',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          animation: `${shimmer} 1.8s linear infinite`,
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
            color: tokens.color.muted,
          },
        }}
      >
        Thinking…
      </Box>
    </Stack>
  )
}
