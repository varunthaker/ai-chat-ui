import { Alert, Box, Button, Skeleton, Stack, Tab, Tabs, Typography } from '@mui/material'
import { useState } from 'react'
import { tokens } from '@/app/theme'
import PageHeader from '@/components/layout/PageHeader'
import WakingHint from '@/features/status/WakingHint'
import { useSlow } from '@/features/status/useSlow'
import type { OrderStatus, PurchaseOrder } from '../api'
import { useDecideOrder, useOrders } from '../hooks'
import { useLastPersona, type Persona } from '../personas'
import OrderCard from './OrderCard'
import DecideDialog, { type Decision } from './DecideDialog'

interface ApprovalsPageProps {
  onOpenSidebar: () => void
}

type Notice = { severity: 'success' | 'error'; text: string } | null

const TABS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'draft', label: 'Waiting for approval' },
  { status: 'approved', label: 'Approved' },
  { status: 'rejected', label: 'Rejected' },
]

/**
 * The approval inbox. Agents create draft orders; only a person decides them,
 * here. The backend checks the chosen role against each order's required approver.
 */
export default function ApprovalsPage({ onOpenSidebar }: ApprovalsPageProps) {
  const [status, setStatus] = useState<OrderStatus>('draft')
  const [lastPersona, setLastPersona] = useLastPersona()
  const orders = useOrders(status)
  const slowLoad = useSlow(orders.isLoading, 3_000)
  const decide = useDecideOrder()
  const [notice, setNotice] = useState<Notice>(null)
  const [deciding, setDeciding] = useState<{ order: PurchaseOrder; decision: Decision } | null>(
    null,
  )

  const label = (o: PurchaseOrder) => o.productName ?? o.sku

  const submit = (order: PurchaseOrder, persona: Persona, reason?: string) => {
    setNotice(null)
    setLastPersona(persona)
    decide.mutate(
      { id: order.id, persona, reject: reason ? { reason } : undefined },
      {
        onSuccess: (o) =>
          setNotice({
            severity: 'success',
            text: `${o.status === 'approved' ? 'Approved' : 'Rejected'} the order for ${label(o)}.`,
          }),
        // 403 (role too low) and 409 (already decided) explain themselves.
        onError: (error) => setNotice({ severity: 'error', text: error.message }),
      },
    )
  }

  return (
    <Stack component="main" sx={{ flex: 1, minWidth: 0, height: '100%' }}>
      <PageHeader
        title="Approvals"
        subtitle="Draft purchase orders wait here for a person to decide"
        onOpenSidebar={onOpenSidebar}
      />

      <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2, md: 3 } }}>
        <Stack spacing={2.5} sx={{ maxWidth: tokens.contentWidth, mx: 'auto', py: 4 }}>
          <Tabs
            value={status}
            onChange={(_, value: OrderStatus) => {
              setStatus(value)
              setNotice(null)
            }}
            sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 40 }}
          >
            {TABS.map((t) => (
              <Tab
                key={t.status}
                value={t.status}
                label={t.label}
                sx={{ textTransform: 'none', fontSize: 13, minHeight: 40 }}
              />
            ))}
          </Tabs>

          {notice && (
            <Alert
              severity={notice.severity}
              variant="outlined"
              onClose={() => setNotice(null)}
              sx={{ borderRadius: 2.5, fontSize: 13 }}
            >
              {notice.text}
            </Alert>
          )}

          {orders.isError ? (
            <Alert
              severity="error"
              variant="outlined"
              sx={{ borderRadius: 2.5, fontSize: 13 }}
              action={
                <Button color="inherit" size="small" onClick={() => void orders.refetch()}>
                  Retry
                </Button>
              }
            >
              {orders.error.message}
            </Alert>
          ) : orders.isLoading ? (
            <Stack spacing={1.5}>
              {slowLoad && <WakingHint />}
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} variant="rounded" height={120} />
              ))}
            </Stack>
          ) : !orders.data?.length ? (
            <Typography
              sx={{ fontSize: 13.5, color: 'text.secondary', py: 3, textAlign: 'center' }}
            >
              {status === 'draft'
                ? 'No drafts waiting. Ask the assistant to "order what we need" to create some.'
                : `No ${status} orders yet.`}
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {orders.data.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  busy={decide.isPending && decide.variables?.id === order.id}
                  onApprove={() => setDeciding({ order, decision: 'approve' })}
                  onReject={() => setDeciding({ order, decision: 'reject' })}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </Box>

      <DecideDialog
        order={deciding?.order ?? null}
        decision={deciding?.decision ?? 'approve'}
        initial={lastPersona}
        onConfirm={(persona, reason) => deciding && submit(deciding.order, persona, reason)}
        onClose={() => setDeciding(null)}
      />
    </Stack>
  )
}
