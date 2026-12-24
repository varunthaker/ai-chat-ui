import { Box, ButtonBase, Tooltip, keyframes } from '@mui/material'
import { tokens } from '@/app/theme'
import { useBackendHealth, type BackendState } from './useBackendHealth'

const pulse = keyframes`
  50% { opacity: 0.35; }
`

type Shown = BackendState | 'checking' | 'waking'

const LABELS: Record<Shown, string> = {
  waking: 'Waking up server…',
  online: 'Connected',
  degraded: 'Backend degraded',
  offline: 'Backend offline',
  checking: 'Checking…',
}

const COLORS: Record<Shown, string> = {
  waking: tokens.color.warn,
  online: '#4ADE80',
  degraded: tokens.color.warn,
  offline: tokens.color.error,
  checking: tokens.color.muted,
}

/** Small dot + label showing whether the agent backend is reachable. Click to recheck. */
export default function BackendStatus() {
  const { data, isFetching, refetch, waking } = useBackendHealth()
  const state: Shown = waking ? 'waking' : (data?.state ?? 'checking')
  const tooltip = waking
    ? 'The demo server sleeps when nobody uses it and takes up to a minute to wake up.'
    : data
      ? `${data.detail} · click to recheck`
      : 'Checking the backend…'

  return (
    <Tooltip title={tooltip}>
      <ButtonBase
        onClick={() => void refetch()}
        aria-label={`${LABELS[state]}. Click to recheck.`}
        sx={{
          gap: 1,
          px: 1,
          py: 0.5,
          borderRadius: 1.5,
          fontSize: 12,
          color: 'text.secondary',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: COLORS[state],
            boxShadow: state === 'online' ? `0 0 8px ${COLORS.online}` : 'none',
            opacity: isFetching && state !== 'online' && state !== 'waking' ? 0.5 : 1,
            animation: state === 'waking' ? `${pulse} 1.2s ease-in-out infinite` : 'none',
          }}
        />
        {LABELS[state]}
      </ButtonBase>
    </Tooltip>
  )
}
