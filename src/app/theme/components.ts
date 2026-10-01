import type { Components, Theme } from '@mui/material'
import { tokens } from './tokens'

const { color } = tokens

export const componentOverrides: Components<Omit<Theme, 'components'>> = {
  MuiCssBaseline: {
    styleOverrides: {
      body: { backgroundColor: color.bg },
      '::selection': { backgroundColor: 'rgba(169,156,255,0.35)' },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { textTransform: 'none', fontWeight: tokens.font.weightMedium, borderRadius: 9 },
    },
  },
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: { backgroundImage: 'none' },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: { backgroundColor: color.sidebar, borderColor: color.border },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: { border: `1px solid ${color.border}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)' },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: { border: `1px solid ${color.border}`, borderRadius: 14 },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: color.active },
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: { backgroundColor: color.paper, border: `1px solid ${color.border}`, fontSize: 12 },
    },
  },
}
