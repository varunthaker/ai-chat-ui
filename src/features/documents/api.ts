import { request } from '@/lib/http'

/** Mirrors the backend's limit, so oversized files are rejected before uploading. */
export const MAX_UPLOAD_MB = 20

export interface StoredDocument {
  title: string
  pages: number
  chunks: number
  uploadedAt: string | null
}

export interface UploadResult {
  title: string
  pages: number
  chunks: number
  /** Chunks of a previous version with the same file name that were replaced. */
  replacedChunks: number
}

interface ListResponseBody {
  documents: Array<{ title: string; pages: number; chunks: number; uploaded_at: string | null }>
}

interface UploadResponseBody {
  title: string
  pages: number
  chunks: number
  replaced_chunks: number
}

export async function listDocuments(): Promise<StoredDocument[]> {
  const body = await request<ListResponseBody>('/documents')
  return body.documents.map((d) => ({
    title: d.title,
    pages: d.pages,
    chunks: d.chunks,
    uploadedAt: d.uploaded_at,
  }))
}

/** Upload a PDF: the backend extracts, chunks, embeds and stores it before replying. */
export async function uploadDocument(file: File): Promise<UploadResult> {
  const form = new FormData()
  form.append('file', file)
  // No Content-Type header: the browser sets multipart/form-data with its boundary.
  const body = await request<UploadResponseBody>('/documents', { method: 'POST', body: form })
  return {
    title: body.title,
    pages: body.pages,
    chunks: body.chunks,
    replacedChunks: body.replaced_chunks,
  }
}

export async function deleteDocument(title: string): Promise<void> {
  await request(`/documents/${encodeURIComponent(title)}`, { method: 'DELETE' })
}

/** Client-side check mirroring the backend, for an instant, friendly error. */
export function validatePdf(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return `"${file.name}" is not a PDF. Only PDF files can be uploaded.`
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `"${file.name}" is larger than ${MAX_UPLOAD_MB} MB.`
  }
  return null
}
