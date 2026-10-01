import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import { useState, type FormEvent } from 'react'

interface RenameDialogProps {
  open: boolean
  initialTitle: string
  onRename: (title: string) => void
  onClose: () => void
}

export default function RenameDialog({ open, initialTitle, onRename, onClose }: RenameDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      {/* Keyed form: remounts with fresh state each time the dialog opens. */}
      {open && (
        <RenameForm
          key={initialTitle}
          initialTitle={initialTitle}
          onRename={onRename}
          onClose={onClose}
        />
      )}
    </Dialog>
  )
}

function RenameForm({ initialTitle, onRename, onClose }: Omit<RenameDialogProps, 'open'>) {
  const [title, setTitle] = useState(initialTitle)
  const canSave = title.trim().length > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSave) return
    onRename(title)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogTitle>Rename conversation</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          size="small"
          margin="dense"
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 80 } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={!canSave}>
          Save
        </Button>
      </DialogActions>
    </form>
  )
}
