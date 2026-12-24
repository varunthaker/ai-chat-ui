import { Box, Stack, Typography, keyframes } from '@mui/material'
import { tokens } from '@/app/theme'
import AssistantOrb from '@/components/common/AssistantOrb'
import WakingHint from '@/features/status/WakingHint'
import { useBackendHealth } from '@/features/status/useBackendHealth'
import { useSlow } from '@/features/status/useSlow'

/** A reply slower than this gets a short note on why it takes a while. */
const SLOW_REPLY_MS = 8_000

const shimmer = keyframes`
  to { background-position: -200% 0; }
`

/**
 * "Thinking…" with a light sweeping across the text while the agent works.
 * While the backend is waking up (free host), says so instead.
 */
export default function TypingIndicator() {
  const { waking } = useBackendHealth()
  const slow = useSlow(true, SLOW_REPLY_MS)

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }} role="status">
      <AssistantOrb />
      <Stack spacing={0.5} sx={{ pt: 0.5 }}>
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
          {waking ? 'Waking up the server…' : 'Thinking…'}
        </Box>
        {waking ? (
          <WakingHint />
        ) : (
          slow && (
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Still working — creating orders runs several agents and can take about 20 seconds.
            </Typography>
          )
        )}
      </Stack>
    </Stack>
  )
}
