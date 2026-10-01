import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import { Box, IconButton, TextField } from '@mui/material'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { agentProfile } from '@/app/agentProfile'
import { tokens } from '@/app/theme'

interface ComposerProps {
  onSend: (text: string) => void
  disabled?: boolean
  /** Changes when the user switches conversation, to clear and refocus the input. */
  resetKey?: string | null
}

export default function Composer({ onSend, disabled = false, resetKey }: ComposerProps) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const canSend = !disabled && text.trim().length > 0

  useEffect(() => {
    setText('')
    inputRef.current?.focus()
  }, [resetKey])

  // Refocus once the reply arrives so the user can type straight away.
  useEffect(() => {
    if (!disabled) inputRef.current?.focus()
  }, [disabled])

  const submit = () => {
    if (!canSend) return
    onSend(text)
    setText('')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit()
  }

  // Enter sends, Shift+Enter adds a line. Ignore Enter while an IME is composing.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  // Only the input box itself: the parent decides where it sits (centred in
  // an empty chat, at the bottom of a conversation).
  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end', // send button stays at the bottom as the text grows
          gap: 1,
          pl: 2.25,
          pr: 1,
          py: 1,
          borderRadius: 3.5,
          border: 1,
          borderColor: 'divider',
          bgcolor: tokens.color.surface,
          backdropFilter: 'blur(8px)',
          transition: 'border-color 120ms',
          '&:focus-within': { borderColor: tokens.color.borderStrong },
        }}
      >
        <TextField
          inputRef={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={agentProfile.inputPlaceholder}
          multiline
          maxRows={6}
          fullWidth
          variant="standard"
          slotProps={{
            input: {
              disableUnderline: true,
              // Vertically centres a single line against the 34px send button.
              sx: { fontSize: 14, lineHeight: 1.5, py: '7px' },
            },
            htmlInput: { 'aria-label': 'Message (Enter to send, Shift+Enter for a new line)' },
          }}
        />
        <IconButton
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          sx={{
            width: 34,
            height: 34,
            flexShrink: 0,
            bgcolor: 'text.primary',
            color: tokens.color.bg,
            '&:hover': { bgcolor: '#FFFFFF' },
            '&.Mui-disabled': { bgcolor: tokens.color.active, color: 'text.secondary' },
          }}
        >
          <ArrowUpwardRoundedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  )
}
