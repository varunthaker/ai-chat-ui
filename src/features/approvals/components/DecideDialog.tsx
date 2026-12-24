import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import type { PurchaseOrder } from '../api'
import { APPROVER_LABEL, ROLES, type Persona, type Role } from '../personas'

export type Decision = 'approve' | 'reject'

interface DecideDialogProps {
  /** The order being decided; null closes the dialog. */
  order: PurchaseOrder | null
  decision: Decision
  /** Last name and role used, to prefill the form. */
  initial: Persona
  onConfirm: (persona: Persona, reason?: string) => void
  onClose: () => void
}

const eur = (value: number | null) =>
  value === null
    ? 'no value'
    : `EUR ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/**
 * Asks who is deciding (name + role) -- and for a rejection, why. There is no
 * login yet: the backend trusts the role and checks it against the order's
 * required approver.
 */
export default function DecideDialog({
  order,
  decision,
  initial,
  onConfirm,
  onClose,
}: DecideDialogProps) {
  const open = order !== null
  const [name, setName] = useState(initial.name)
  const [role, setRole] = useState<Role>(initial.role)
  const [reason, setReason] = useState('')

  // Fresh form each time it opens, prefilled with the last name and role.
  useEffect(() => {
    if (open) {
      setName(initial.name)
      setRole(initial.role)
      setReason('')
    }
  }, [open, initial.name, initial.role])

  const rejecting = decision === 'reject'
  const ready = name.trim() !== '' && (!rejecting || reason.trim() !== '')
  const product = order ? (order.productName ?? order.sku) : ''
  const needed = order?.requiredApprover
    ? APPROVER_LABEL[order.requiredApprover]
    : 'Operations Director'

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{rejecting ? 'Reject order' : 'Approve order'}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2, fontSize: 13.5 }}>
          {product}: {order?.quantity} units, {eur(order?.totalValue ?? null)}. Needs: {needed}.
        </DialogContentText>
        <Stack spacing={2}>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="Your name"
            placeholder="e.g. Anna Schmidt"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <TextField
            select
            fullWidth
            size="small"
            label="Your role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.map((r) => (
              <MenuItem key={r.role} value={r.role}>
                <Stack>
                  <Typography sx={{ fontSize: 13.5 }}>{r.label}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                    May decide orders {r.limit}
                  </Typography>
                </Stack>
              </MenuItem>
            ))}
          </TextField>
          {rejecting && (
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          )}
          <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
            Demo mode: no login yet, so your role is taken as entered.
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color={rejecting ? 'error' : 'primary'}
          disabled={!ready}
          onClick={() => {
            onConfirm({ name: name.trim(), role }, rejecting ? reason.trim() : undefined)
            onClose()
          }}
        >
          {rejecting ? 'Reject' : 'Approve'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
