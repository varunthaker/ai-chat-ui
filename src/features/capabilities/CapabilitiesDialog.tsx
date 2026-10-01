import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { tokens } from '@/app/theme'
import { request } from '@/lib/http'

interface ToolInfo {
  name: string
  description: string
}

async function listTools(): Promise<ToolInfo[]> {
  const body = await request<{ tools: ToolInfo[] }>('/chat/tools')
  return body.tools
}

interface CapabilitiesDialogProps {
  open: boolean
  onClose: () => void
}

/** Lists the agent's tools (GET /chat/tools) with their descriptions. */
export default function CapabilitiesDialog({ open, onClose }: CapabilitiesDialogProps) {
  const tools = useQuery({ queryKey: ['tools'], queryFn: listTools, enabled: open })

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', pr: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 600 }}>What this assistant can do</Typography>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.25 }}>
            The tools it can use to answer. It picks them automatically.
          </Typography>
        </Box>
        <IconButton aria-label="Close" onClick={onClose} sx={{ color: 'text.secondary' }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'divider' }}>
        {tools.isLoading && (
          <Stack spacing={1.5}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={56} />
            ))}
          </Stack>
        )}
        {tools.isError && (
          <Alert severity="error" variant="outlined" sx={{ borderRadius: 2.5, fontSize: 13 }}>
            {tools.error.message}
          </Alert>
        )}
        {tools.data && (
          <Stack spacing={2}>
            {tools.data.map((tool) => (
              <Box key={tool.name}>
                <Typography
                  sx={{ fontFamily: tokens.font.mono, fontSize: 12.5, color: 'primary.main' }}
                >
                  {tool.name}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: tokens.color.textSecondary, mt: 0.5 }}>
                  {tool.description}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}
