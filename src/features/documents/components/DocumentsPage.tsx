import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { tokens } from '@/app/theme'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import PageHeader from '@/components/layout/PageHeader'
import { validatePdf, type StoredDocument } from '../api'
import { useDeleteDocument, useDocuments, useUploadDocument } from '../hooks'
import DocumentList from './DocumentList'
import UploadDropzone from './UploadDropzone'

interface DocumentsPageProps {
  onOpenSidebar: () => void
}

type Notice = { severity: 'success' | 'error'; text: string } | null

/** Upload, list and delete the PDFs the assistant searches (RAG). */
export default function DocumentsPage({ onOpenSidebar }: DocumentsPageProps) {
  const documents = useDocuments()
  const upload = useUploadDocument()
  const remove = useDeleteDocument()

  const [notice, setNotice] = useState<Notice>(null)
  const [pendingReplace, setPendingReplace] = useState<File | null>(null)
  const [pendingDelete, setPendingDelete] = useState<StoredDocument | null>(null)

  const startUpload = (file: File) => {
    setNotice(null)
    upload.mutate(file, {
      onSuccess: (result) =>
        setNotice({
          severity: 'success',
          text:
            `${result.replacedChunks ? 'Replaced' : 'Added'} "${result.title}": ` +
            `${result.pages} page${result.pages === 1 ? '' : 's'}, ` +
            `${result.chunks} chunk${result.chunks === 1 ? '' : 's'}. The assistant can search it now.`,
        }),
      onError: (error) => setNotice({ severity: 'error', text: error.message }),
    })
  }

  const handleFile = (file: File) => {
    const problem = validatePdf(file)
    if (problem) {
      setNotice({ severity: 'error', text: problem })
      return
    }
    // Same file name replaces the stored version on the backend: confirm first.
    if (documents.data?.some((d) => d.title === file.name)) {
      setPendingReplace(file)
      return
    }
    startUpload(file)
  }

  const confirmDelete = (doc: StoredDocument) => {
    setNotice(null)
    remove.mutate(doc.title, {
      onSuccess: () => setNotice({ severity: 'success', text: `Deleted "${doc.title}".` }),
      onError: (error) => setNotice({ severity: 'error', text: error.message }),
    })
  }

  return (
    <Stack component="main" sx={{ flex: 1, minWidth: 0, height: '100%' }}>
      <PageHeader
        title="Documents"
        subtitle="Policies and SOPs the assistant can search"
        onOpenSidebar={onOpenSidebar}
      />

      <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 2, md: 3 } }}>
        <Stack spacing={3} sx={{ maxWidth: tokens.contentWidth, mx: 'auto', py: 4 }}>
          <UploadDropzone
            onFile={handleFile}
            busyFileName={upload.isPending ? (upload.variables?.name ?? 'file') : null}
          />

          {notice && (
            <Alert
              severity={notice.severity}
              variant="outlined"
              onClose={() => setNotice(null)}
              sx={{ borderRadius: 2.5, fontSize: 13 }}
            >
              {notice.text}
            </Alert>
          )}

          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 600, mb: 1.5 }}>
              Uploaded documents
              {documents.data && (
                <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400, ml: 1 }}>
                  {documents.data.length}
                </Box>
              )}
            </Typography>

            {documents.isError ? (
              <Alert
                severity="error"
                variant="outlined"
                sx={{ borderRadius: 2.5, fontSize: 13 }}
                action={
                  <Button color="inherit" size="small" onClick={() => void documents.refetch()}>
                    Retry
                  </Button>
                }
              >
                {documents.error.message}
              </Alert>
            ) : (
              <DocumentList
                documents={documents.data}
                isLoading={documents.isLoading}
                onDelete={setPendingDelete}
              />
            )}
          </Box>
        </Stack>
      </Box>

      <ConfirmDialog
        open={pendingReplace !== null}
        title="Replace document?"
        description={`"${pendingReplace?.name}" is already uploaded. The new file will replace it.`}
        confirmLabel="Replace"
        onConfirm={() => pendingReplace && startUpload(pendingReplace)}
        onClose={() => setPendingReplace(null)}
      />
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete document?"
        description={`"${pendingDelete?.title}" will be removed and the assistant can no longer search it.`}
        confirmLabel="Delete"
        onConfirm={() => pendingDelete && confirmDelete(pendingDelete)}
        onClose={() => setPendingDelete(null)}
      />
    </Stack>
  )
}
