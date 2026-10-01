import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import { Box, ButtonBase, LinearProgress, Typography } from '@mui/material'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { tokens } from '@/app/theme'
import { MAX_UPLOAD_MB } from '../api'

interface UploadDropzoneProps {
  onFile: (file: File) => void
  /** File name being processed; shows progress and blocks new uploads. */
  busyFileName?: string | null
}

/** Drag-and-drop or click-to-browse area for a single PDF. */
export default function UploadDropzone({ onFile, busyFileName }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const busy = Boolean(busyFileName)

  const pick = (files: FileList | null) => {
    const file = files?.[0]
    if (file && !busy) onFile(file)
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    pick(event.dataTransfer.files)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    pick(event.target.files)
    event.target.value = '' // allow choosing the same file again
  }

  return (
    <ButtonBase
      component="div"
      role="button"
      tabIndex={0}
      disabled={busy}
      aria-label="Upload a PDF"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click()
      }}
      onDragOver={(event) => {
        event.preventDefault()
        if (!busy) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      sx={{
        width: '100%',
        display: 'block',
        textAlign: 'center',
        px: 3,
        py: 4,
        borderRadius: 3,
        border: '1.5px dashed',
        borderColor: dragging ? 'primary.main' : tokens.color.borderStrong,
        bgcolor: dragging ? 'rgba(169,156,255,0.06)' : tokens.color.surface,
        transition: 'border-color 120ms, background-color 120ms',
        '&:hover, &.Mui-focusVisible': { borderColor: busy ? undefined : 'primary.main' },
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={handleChange}
      />
      {busy ? (
        <Box sx={{ maxWidth: 360, mx: 'auto' }}>
          <Typography sx={{ fontSize: 14, fontWeight: 500 }} noWrap>
            Processing {busyFileName}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5, mb: 2 }}>
            Reading, chunking and embedding. This can take a few seconds.
          </Typography>
          <LinearProgress sx={{ borderRadius: 1 }} />
        </Box>
      ) : (
        <>
          <CloudUploadOutlinedIcon sx={{ fontSize: 30, color: 'text.secondary' }} />
          <Typography sx={{ fontSize: 14, fontWeight: 500, mt: 1 }}>
            Drop a PDF here or{' '}
            <Box component="span" sx={{ color: 'primary.main' }}>
              browse
            </Box>
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.5 }}>
            Policies, SOPs and manuals with selectable text · up to {MAX_UPLOAD_MB} MB
          </Typography>
        </>
      )}
    </ButtonBase>
  )
}
