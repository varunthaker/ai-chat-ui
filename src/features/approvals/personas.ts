import { useEffect, useState } from 'react'

export type Role = 'staff' | 'warehouse_manager' | 'operations_director'

/**
 * Who decides an order: the name and role entered in the decision dialog.
 * There is no login yet, so both are sent with the decision and the backend
 * trusts them; it checks the role against the order's required approver.
 */
export interface Persona {
  name: string
  role: Role
}

export const ROLES: Array<{ role: Role; label: string; limit: string }> = [
  { role: 'staff', label: 'Staff', limit: 'up to EUR 1,000' },
  { role: 'warehouse_manager', label: 'Warehouse Manager', limit: 'up to EUR 5,000' },
  { role: 'operations_director', label: 'Operations Director', limit: 'all orders' },
]

export const APPROVER_LABEL: Record<string, string> = {
  none: 'No approval needed',
  warehouse_manager: 'Warehouse Manager',
  operations_director: 'Operations Director',
}

const KEY = 'approvals.lastPersona'

function load(): Persona {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Persona>
    return {
      name: typeof saved.name === 'string' ? saved.name : '',
      role: ROLES.some((r) => r.role === saved.role) ? (saved.role as Role) : 'staff',
    }
  } catch {
    return { name: '', role: 'staff' }
  }
}

/** The last name and role used, remembered in this browser to prefill the dialog. */
export function useLastPersona(): [Persona, (persona: Persona) => void] {
  const [persona, setPersona] = useState<Persona>(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(persona)), [persona])
  return [persona, setPersona]
}
