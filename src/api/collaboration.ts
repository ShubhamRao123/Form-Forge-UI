import { apiRequest } from './client'
import type { Folder, FormRecord } from '../types'

export interface CollaborationUser {
  _id: string
  name: string
  email: string
}

export interface CollaborationRequestRecord {
  _id: string
  from: CollaborationUser
  to: CollaborationUser
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

export interface CollaborationWorkspace {
  owner: CollaborationUser
  folders: Folder[]
  forms: FormRecord[]
}

export function createCollaborationRequest(email: string) {
  return apiRequest<{ request: CollaborationRequestRecord }>('/collaboration/requests', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export function getPendingCollaborationRequests() {
  return apiRequest<{ requests: CollaborationRequestRecord[] }>('/collaboration/requests/pending')
    .then(({ requests }) => requests)
}

export function getSentCollaborationRequests() {
  return apiRequest<{ requests: CollaborationRequestRecord[] }>('/collaboration/requests/sent')
    .then(({ requests }) => requests)
}

export function getCollaborations() {
  return apiRequest<{ connections: CollaborationRequestRecord[] }>('/collaboration/connections')
    .then(({ connections }) => connections)
}

export function respondToCollaborationRequest(requestId: string, status: 'accepted' | 'declined') {
  return apiRequest<{ request: CollaborationRequestRecord }>(
    `/collaboration/requests/${encodeURIComponent(requestId)}/respond`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
  )
}

export async function getCollaboratorWorkspace(userId: string) {
  const folders: Folder[] = []
  const forms: FormRecord[] = []
  let owner: CollaborationUser | undefined
  let skip = 0
  const limit = 100

  while (true) {
    const page = await apiRequest<{
      owner: CollaborationUser
      folders: Folder[]
      forms: FormRecord[]
    }>(`/collaboration/workspace/${encodeURIComponent(userId)}?limit=${limit}&skip=${skip}`)
    owner = page.owner
    folders.push(...page.folders)
    forms.push(...page.forms)
    if (page.folders.length < limit && page.forms.length < limit) break
    skip += limit
  }

  if (!owner) throw new Error('The collaborator workspace was empty.')
  return { owner, folders, forms }
}
