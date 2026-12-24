import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { approveOrder, listOrders, rejectOrder, type OrderStatus } from './api'
import type { Persona } from './personas'

const ordersKey = ['purchase-orders'] as const

export function useOrders(status: OrderStatus) {
  return useQuery({ queryKey: [...ordersKey, status], queryFn: () => listOrders(status) })
}

/** Approve or reject, then refresh every tab (the order moves between them). */
export function useDecideOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (d: { id: string; persona: Persona; reject?: { reason: string } }) =>
      d.reject ? rejectOrder(d.id, d.persona, d.reject.reason) : approveOrder(d.id, d.persona),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ordersKey }),
  })
}
