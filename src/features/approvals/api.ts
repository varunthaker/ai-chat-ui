import { request } from '@/lib/http'
import type { Persona } from './personas'

export type OrderStatus = 'draft' | 'approved' | 'rejected'
export type Approver = 'none' | 'warehouse_manager' | 'operations_director'

export interface PurchaseOrder {
  id: string
  sku: string
  productName: string | null
  quantity: number
  unitPrice: number | null
  totalValue: number | null
  /** Who must approve, from the policy's limits. Null when the order has no value. */
  requiredApprover: Approver | null
  /** The order review agent's notes: start with OK or CONCERN. */
  reviewNotes: string | null
  status: OrderStatus
  createdBy: 'agent' | 'user' | string
  createdAt: string
  decidedBy: string | null
  decidedAt: string | null
  rejectReason: string | null
}

interface OrderBody {
  order_id: string
  sku: string
  product_name: string | null
  quantity: number
  unit_price: number | null
  total_value: number | null
  required_approver: Approver | null
  review_notes: string | null
  status: OrderStatus
  created_by: string
  created_at: string
  decided_by: string | null
  decided_at: string | null
  reject_reason: string | null
}

function toOrder(o: OrderBody): PurchaseOrder {
  return {
    id: o.order_id,
    sku: o.sku,
    productName: o.product_name,
    quantity: o.quantity,
    unitPrice: o.unit_price,
    totalValue: o.total_value,
    requiredApprover: o.required_approver,
    reviewNotes: o.review_notes,
    status: o.status,
    createdBy: o.created_by,
    createdAt: o.created_at,
    decidedBy: o.decided_by,
    decidedAt: o.decided_at,
    rejectReason: o.reject_reason,
  }
}

/** The approval inbox (status=draft) or the decided orders, newest first. */
export async function listOrders(status: OrderStatus): Promise<PurchaseOrder[]> {
  const body = await request<{ orders: OrderBody[] }>(`/purchase-orders?status=${status}`)
  return body.orders.map(toOrder)
}

const json = (payload: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

/** Approve a draft. The backend answers 403 if the role is below the required approver. */
export async function approveOrder(id: string, persona: Persona): Promise<PurchaseOrder> {
  const body = await request<OrderBody>(
    `/purchase-orders/${encodeURIComponent(id)}/approve`,
    json({ decided_by: persona.name, role: persona.role }),
  )
  return toOrder(body)
}

/** Reject a draft with a reason. Same role rule as approving. */
export async function rejectOrder(
  id: string,
  persona: Persona,
  reason: string,
): Promise<PurchaseOrder> {
  const body = await request<OrderBody>(
    `/purchase-orders/${encodeURIComponent(id)}/reject`,
    json({ decided_by: persona.name, role: persona.role, reason }),
  )
  return toOrder(body)
}
