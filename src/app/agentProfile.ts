import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded'
import { env } from '@/lib/env'

/**
 * Everything agent-specific about the UI lives here. To reuse the UI for
 * another agent, change these values (and VITE_AGENT_URL / VITE_APP_NAME).
 */
export const agentProfile = {
  name: env.appName,
  /**
   * Symbol inside the assistant orb. Any @mui/icons-material icon works
   * (Apache-2.0). Alternatives: Inventory2Rounded, WarehouseRounded, ViewInArRounded,
   * LocalShippingRounded, AutoAwesomeRounded (generic AI).
   */
  icon: WidgetsRoundedIcon,
  tagline: 'Ask about stock levels, suppliers, purchase orders and procurement policy.',
  inputPlaceholder: 'Ask about inventory, suppliers or policies…',
  /** Small note under the input during a conversation. */
  disclaimer: 'Answers use your inventory data and uploaded policies. Check important details.',
  /** Starter prompts shown as pills in an empty conversation: short label, full question. */
  suggestions: [
    {
      label: 'Items below reorder threshold',
      prompt: 'Which items are below their reorder threshold?',
    },
    {
      label: 'PalletCo lead time',
      prompt: "What is PalletCo's lead time and minimum order quantity?",
    },
    { label: 'Approval limits', prompt: 'Who has to approve a purchase order above EUR 5,000?' },
    {
      label: 'Damaged goods',
      prompt: 'How long do we have to report damaged goods to a supplier?',
    },
    { label: 'Supplier performance', prompt: 'What happens if a supplier is regularly late?' },
  ],
} as const
