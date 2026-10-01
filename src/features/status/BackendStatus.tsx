import { Box, ButtonBase, Tooltip } from '@mui/material'
import { tokens } from '@/app/theme'
import { useBackendHealth, type BackendState } from './useBackendHealth'

const LABELS: Record<BackendState | 'checking', string> = {
  online: 'Connected',
  degraded: 'Backend degraded',
  offline: 'Backend offline',
  checking: 'Checking…',
}

const COLORS: Record<BackendState | 'checking', string> = {
  online: '#4ADE80',
  degraded: tokens.color.warn,
  offline: tokens.color.error,
  checking: tokens.color.muted,
}

/** Small dot + label showing whether the agent backend is reachable. Click to recheck. */
export default function BackendStatus() {
  const { data, isFetching, refetch } = useBackendHealth()
  const state = data?.state ?? 'checking'

  return (
    <Tooltip title={data ? `${data.detail} · click to recheck` : 'Checking the backend…'}>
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
            opacity: isFetching && state !== 'online' ? 0.5 : 1,
          }}
        />
        {LABELS[state]}
      </ButtonBase>
    </Tooltip>
  )
}
