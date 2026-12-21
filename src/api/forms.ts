import { apiRequest } from './client'
import type { Folder, FormInput, FormRecord, FormSubmission } from '../types'

const PAGE_SIZE = 100

async function getAllPages<T>(path: string, collection: 'folders' | 'forms') {
  const items: T[] = []
  let skip = 0

  while (true) {
    const page = await apiRequest<Record<string, T[]>>(`${path}?limit=${PAGE_SIZE}&skip=${skip}`)
    const pageItems = page[collection]
    items.push(...pageItems)
    if (pageItems.length < PAGE_SIZE) return items
    skip += pageItems.length
  }
}

export interface CreateFormInput {
  name: string
  description: string
  inputs: FormInput[]
  status: 'draft'
}

export interface UpdateFormInput {
  name: string
  description: string
  inputs: FormInput[]
}

export function getFolders() {
  return apiRequest<{ folders: Folder[] }>('/forms/folders').then(({ folders }) => folders)
}

export function getAllFolders() {
  return getAllPages<Folder>('/forms/folders', 'folders')
}

export function getFolder(folderId: string) {
  return apiRequest<{ folder: Folder }>(`/forms/folders/${encodeURIComponent(folderId)}`).then(
    ({ folder }) => folder,
  )
}

export function createFolder(name: string, description: string) {
  return apiRequest<{ folder: Folder }>('/forms/folders', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  }).then(({ folder }) => folder)
}

export function getUnfiledForms() {
  return apiRequest<{ forms: FormRecord[] }>('/forms').then(({ forms }) => forms)
}

export function getAllForms() {
  return getAllPages<FormRecord>('/forms/all', 'forms')
}

export function getFolderForms(folderId: string) {
  return apiRequest<{ forms: FormRecord[] }>(
    `/forms/folders/${encodeURIComponent(folderId)}/forms`,
  ).then(({ forms }) => forms)
}

export function createForm(input: CreateFormInput, folderId?: string) {
  const path = folderId
    ? `/forms/folders/${encodeURIComponent(folderId)}/forms`
    : '/forms'
  return apiRequest<{ form: FormRecord }>(path, {
    method: 'POST',
    body: JSON.stringify(input),
  }).then(({ form }) => form)
}

function ownerQuery(ownerId?: string) {
  return ownerId ? `?ownerId=${encodeURIComponent(ownerId)}` : ''
}

export function getForm(formId: string, ownerId?: string) {
  return apiRequest<{ form: FormRecord }>(`/forms/${encodeURIComponent(formId)}${ownerQuery(ownerId)}`).then(
    ({ form }) => form,
  )
}

export function updateForm(formId: string, input: UpdateFormInput, ownerId?: string) {
  return apiRequest<{ form: FormRecord }>(`/forms/${encodeURIComponent(formId)}${ownerQuery(ownerId)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  }).then(({ form }) => form)
}

export function publishForm(formId: string, ownerId?: string) {
  return apiRequest<{ form: FormRecord }>(`/forms/${encodeURIComponent(formId)}/publish${ownerQuery(ownerId)}`, {
    method: 'POST',
  }).then(({ form }) => form)
}

export function getPublishedForm(shareToken: string) {
  return apiRequest<{ form: FormRecord }>(`/forms/public/${encodeURIComponent(shareToken)}`, {
    authenticated: false,
  }).then(({ form }) => form)
}

export function submitForm(shareToken: string, answers: Record<string, string | boolean>) {
  return apiRequest<{ submission: Pick<FormSubmission, '_id' | 'createdAt'> }>(
    `/forms/public/${encodeURIComponent(shareToken)}/submissions`,
    {
      method: 'POST',
      authenticated: false,
      body: JSON.stringify({ answers }),
    },
  ).then(({ submission }) => submission)
}

export function getFormSubmissions(formId: string, ownerId?: string) {
  return apiRequest<{ form: FormRecord; submissions: FormSubmission[] }>(
    `/forms/${encodeURIComponent(formId)}/submissions${ownerQuery(ownerId)}`,
  )
}
