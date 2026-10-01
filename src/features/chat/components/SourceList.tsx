import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import { Box, Stack, Tooltip, Typography } from '@mui/material'
import { tokens } from '@/app/theme'
import type { Citation } from '../citations'

const EXCERPT_LENGTH = 280

function excerpt(text: string): string {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  return oneLine.length > EXCERPT_LENGTH ? `${oneLine.slice(0, EXCERPT_LENGTH)}…` : oneLine
}

/** "Sources" chips under an answer; hover one to read the passage it came from. */
export default function SourceList({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) return null

  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 1.5 }}>
      <Typography sx={{ fontSize: 12, color: 'text.secondary', mr: 0.25 }}>Sources</Typography>
      {citations.map((citation) => (
        <Tooltip
          key={`${citation.source}|${citation.pages ?? ''}`}
          title={citation.excerpt ? excerpt(citation.excerpt) : citation.source}
          slotProps={{ tooltip: { sx: { maxWidth: 380, lineHeight: 1.5, p: 1.25 } } }}
        >
          <Box
            tabIndex={0}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.1,
              py: 0.5,
              borderRadius: 999,
              fontSize: 12,
              color: tokens.color.textSecondary,
              bgcolor: 'rgba(169,156,255,0.08)',
              border: 1,
              borderColor: 'rgba(169,156,255,0.25)',
              cursor: 'default',
              outline: 'none',
              '&:hover, &:focus-visible': { borderColor: 'primary.main', color: 'text.primary' },
            }}
          >
            <DescriptionOutlinedIcon sx={{ fontSize: 13, color: 'primary.main' }} />
            {citation.source}
            {citation.pages && (
              <Box component="span" sx={{ color: 'text.secondary' }}>
                · p. {citation.pages}
              </Box>
            )}
          </Box>
        </Tooltip>
      ))}
    </Stack>
  )
}
