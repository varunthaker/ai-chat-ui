import { Typography } from '@mui/material'

/**
 * Why the first request can be slow: the backend runs on a free host that
 * sleeps after 15 minutes without traffic and needs up to a minute to wake.
 */
export default function WakingHint() {
  return (
    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
      The demo server sleeps when nobody uses it. Waking it can take up to a minute — only the first
      request is slow.
    </Typography>
  )
}
