import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import { tokens } from '@/app/theme'
import type { PurchaseOrder } from '../api'
import { APPROVER_LABEL } from '../personas'

interface OrderCardProps {
  order: PurchaseOrder
  busy: boolean
  onApprove: () => void
  onReject: () => void
}

const eur = (value: number | null) =>
  value === null
    ? '—'
    : `EUR ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

/** One purchase order: facts, the reviewer's notes, and the decision. */
export default function OrderCard({ order, busy, onApprove, onReject }: OrderCardProps) {
  const notes = order.reviewNotes?.trim() ?? ''
  const concern = /^CONCERN/i.test(notes)
  const isDraft = order.status === 'draft'

  return (
    <Box
      sx={{
        border: 1,
        borderColor: concern ? tokens.color.warn : 'divider',
        borderRadius: 2.5,
        bgcolor: tokens.color.surface,
        p: 2,
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
            {order.productName ?? order.sku}
          </Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            {order.sku} · {order.quantity} units · {eur(order.totalValue)} · created{' '}
            {formatDate(order.createdAt)}
          </Typography>
        </Box>
        <Stack direction="row" spacing={0.75} sx={{ flexShrink: 0 }}>
          {order.createdBy === 'agent' && (
            <Chip
              size="small"
              icon={<SmartToyOutlinedIcon />}
              label="Created by AI"
              variant="outlined"
            />
          )}
          <Chip
            size="small"
            label={
              order.requiredApprover
                ? APPROVER_LABEL[order.requiredApprover]
                : 'Operations Director (no value)'
            }
            variant="outlined"
          />
        </Stack>
      </Stack>

      {notes && (
        <Box
          sx={{
            mt: 1.5,
            p: 1.25,
            borderRadius: 2,
            bgcolor: tokens.color.hover,
            borderLeft: 3,
            borderColor: concern ? tokens.color.warn : tokens.color.accent,
          }}
        >
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', mb: 0.5 }}>
            AI REVIEW {concern ? '· CONCERN' : ''}
          </Typography>
          <Typography sx={{ fontSize: 12.5, whiteSpace: 'pre-line' }}>{notes}</Typography>
        </Box>
      )}

      {isDraft ? (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 1.5, alignItems: 'center', justifyContent: 'flex-end' }}
        >
          <Button size="small" color="inherit" disabled={busy} onClick={onReject}>
            Reject
          </Button>
          <Button size="small" variant="contained" disabled={busy} onClick={onApprove}>
            {busy ? 'Saving…' : 'Approve'}
          </Button>
        </Stack>
      ) : (
        <Typography sx={{ mt: 1.5, fontSize: 12, color: 'text.secondary' }}>
          {order.status === 'approved' ? 'Approved' : 'Rejected'} by {order.decidedBy ?? '—'} ·{' '}
          {formatDate(order.decidedAt)}
          {order.rejectReason && ` · Reason: ${order.rejectReason}`}
        </Typography>
      )}
    </Box>
  )
}
