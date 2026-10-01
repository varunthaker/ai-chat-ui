import { Box } from '@mui/material'
import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { tokens } from '@/app/theme'

// Agent replies are Markdown (tables, lists, bold). Links open in a new tab.
const components: Components = {
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
}

function MarkdownContent({ text }: { text: string }) {
  return (
    <Box
      sx={{
        fontSize: 14,
        lineHeight: 1.65,
        overflowWrap: 'anywhere',
        '& > :first-of-type': { mt: 0 },
        '& > :last-child': { mb: 0 },
        '& p': { my: 1.25 },
        '& strong': { fontWeight: 600 },
        '& ul, & ol': { my: 1, pl: 2.5 },
        '& li': { my: 0.5 },
        '& h1, & h2, & h3, & h4': { mt: 2, mb: 1, fontSize: 15, fontWeight: 600 },
        '& a': { color: 'primary.main', textUnderlineOffset: 3 },
        '& hr': { border: 0, borderTop: 1, borderColor: 'divider', my: 2 },
        '& code': {
          fontFamily: tokens.font.mono,
          fontSize: 12.5,
          bgcolor: tokens.color.surface,
          border: 1,
          borderColor: 'divider',
          px: 0.5,
          borderRadius: 1,
        },
        '& pre': {
          bgcolor: tokens.color.surface,
          border: 1,
          borderColor: 'divider',
          p: 1.5,
          borderRadius: 2,
          overflowX: 'auto',
          '& code': { p: 0, border: 0, bgcolor: 'transparent' },
        },
        // Tables: row lines only, scroll sideways instead of stretching the page.
        '& table': {
          display: 'block',
          maxWidth: '100%',
          overflowX: 'auto',
          borderCollapse: 'collapse',
          my: 1.5,
          fontSize: 13,
        },
        '& th, & td': {
          borderBottom: 1,
          borderColor: 'divider',
          px: 1.25,
          py: 1,
          textAlign: 'left',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
        },
        '& th': { fontWeight: 500, fontSize: 12, color: 'text.secondary' },
      }}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </Box>
  )
}

export default memo(MarkdownContent)
