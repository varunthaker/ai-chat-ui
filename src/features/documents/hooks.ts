import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteDocument, listDocuments, uploadDocument } from './api'

const documentsKey = ['documents'] as const

export function useDocuments() {
  return useQuery({ queryKey: documentsKey, queryFn: listDocuments })
}

/** Upload a PDF, then refresh the list. */
export function useUploadDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadDocument,
    onSettled: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}

/** Delete a document by title, then refresh the list. */
export function useDeleteDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDocument,
    onSettled: () => queryClient.invalidateQueries({ queryKey: documentsKey }),
  })
}
