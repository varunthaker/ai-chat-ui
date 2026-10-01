/** Raw design values ("Midnight"). Palette and component overrides are built from these. */
export const tokens = {
  color: {
    bg: '#0B0B12', // chat area
    sidebar: '#0E0E16',
    paper: '#16161F', // menus, dialogs (need a solid surface)
    surface: 'rgba(255,255,255,0.035)', // chips, composer, buttons
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.18)',
    hover: 'rgba(255,255,255,0.05)',
    active: 'rgba(255,255,255,0.08)',
    userBubble: 'rgba(255,255,255,0.08)',
    text: '#EDEDF3',
    textSecondary: '#B9B9C6',
    muted: '#80808F',
    accent: '#A99CFF', // the only accent: links, active item, tool icons
    warn: '#FBBF77',
    error: '#F87171', // icon
    errorText: '#F2B8B5', // softer, for sentences
  },
  /** Assistant orb: our own gradient behind the agent icon (agentProfile.icon). */
  orbGradient:
    'radial-gradient(circle at 30% 25%, #FDE2FF 0%, #C4A5FF 35%, #7C6CF0 70%, #4F46E5 100%)',
  orbGlow: 'rgba(167,139,250,0.45)',
  /** Soft glow at the bottom of the chat area. */
  chatGlow:
    'radial-gradient(60% 70% at 70% 100%, rgba(124,108,240,0.16), transparent 70%), ' +
    'radial-gradient(40% 50% at 25% 100%, rgba(251,146,60,0.08), transparent 70%)',
  radius: 10,
  sidebarWidth: 260,
  contentWidth: 720,
  font: {
    family: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    baseSize: 14,
    weightRegular: 400,
    weightMedium: 500,
    weightBold: 600,
  },
} as const
