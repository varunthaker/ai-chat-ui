import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined'
import {
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import type { StoredDocument } from '../api'

interface DocumentListProps {
  documents: StoredDocument[] | undefined
  isLoading: boolean
  onDelete: (document: StoredDocument) => void
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const headCell = { fontSize: 12, fontWeight: 500, color: 'text.secondary', py: 1 } as const

export default function DocumentList({ documents, isLoading, onDelete }: DocumentListProps) {
  if (isLoading) {
    return (
      <Stack spacing={1}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={44} />
        ))}
      </Stack>
    )
  }

  if (!documents?.length) {
    return (
      <Typography sx={{ fontSize: 13.5, color: 'text.secondary', py: 3, textAlign: 'center' }}>
        No documents yet. Upload a PDF so the assistant can answer from it.
      </Typography>
    )
  }

  return (
    <Table size="small" sx={{ '& td, & th': { borderColor: 'divider' } }}>
      <TableHead>
        <TableRow>
          <TableCell sx={headCell}>Document</TableCell>
          <TableCell sx={headCell} align="right">
            Pages
          </TableCell>
          <TableCell sx={headCell} align="right">
            Chunks
          </TableCell>
          <TableCell sx={{ ...headCell, display: { xs: 'none', sm: 'table-cell' } }}>
            Uploaded
          </TableCell>
          <TableCell sx={headCell} />
        </TableRow>
      </TableHead>
      <TableBody>
        {documents.map((doc) => (
          <TableRow key={doc.title} hover>
            <TableCell sx={{ py: 1.25, maxWidth: 0, width: '55%' }}>
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <PictureAsPdfOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography sx={{ fontSize: 13.5 }} noWrap title={doc.title}>
                  {doc.title}
                </Typography>
              </Stack>
            </TableCell>
            <TableCell align="right" sx={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
              {doc.pages}
            </TableCell>
            <TableCell align="right" sx={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
              {doc.chunks}
            </TableCell>
            <TableCell
              sx={{
                fontSize: 13,
                color: 'text.secondary',
                whiteSpace: 'nowrap',
                display: { xs: 'none', sm: 'table-cell' },
              }}
            >
              {formatDate(doc.uploadedAt)}
            </TableCell>
            <TableCell align="right" sx={{ width: 48 }}>
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  aria-label={`Delete ${doc.title}`}
                  onClick={() => onDelete(doc)}
                  sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
