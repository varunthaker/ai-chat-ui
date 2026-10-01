import { Box } from '@mui/material'
import { agentProfile } from '@/app/agentProfile'
import { tokens } from '@/app/theme'

interface AssistantOrbProps {
  size?: number
}

/**
 * The assistant's avatar: our own gradient orb with the agent's Material icon
 * (Apache-2.0, set in agentProfile) -- deliberately not any vendor's logo.
 */
export default function AssistantOrb({ size = 28 }: AssistantOrbProps) {
  const Icon = agentProfile.icon
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        background: tokens.orbGradient,
        boxShadow: `0 0 ${Math.round(size * 0.6)}px ${tokens.orbGlow}`,
        color: '#fff',
      }}
    >
      <Icon sx={{ fontSize: Math.round(size * 0.52) }} />
    </Box>
  )
}
