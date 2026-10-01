import type { PaletteOptions } from '@mui/material'
import { tokens } from './tokens'

const { color } = tokens

export const palette: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: color.accent,
    contrastText: color.bg,
  },
  warning: {
    main: color.warn,
  },
  background: {
    default: color.bg,
    paper: color.paper,
  },
  text: {
    primary: color.text,
    secondary: color.muted,
  },
  divider: color.border,
  action: {
    hover: color.hover,
    selected: color.active,
  },
}
