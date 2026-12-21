export interface UserProfile {
  _id?: string
  name: string
  email: string
  phone?: string
  language?: string
}

export interface Folder {
  _id: string
  name: string
  description: string
  updatedAt: string
  createdAt: string
}

export interface FormInput {
  fieldID?: string
  type: string
  label?: string
  content?: string
  imageUrl?: string
  altText?: string
  placeholder?: string
  inputType?: string
  rows?: number
  options?: string[]
  required?: boolean
  helpText?: string
}

export interface FormRecord {
  _id: string
  formID: string
  folderID?: string
  name: string
  description: string
  inputs: FormInput[]
  settings?: {
    submitButtonText?: string
    successMessage?: string
    allowMultipleSubmissions?: boolean
    collectEmail?: boolean
  }
  shareToken?: string
  status: 'draft' | 'published' | 'archived'
  createdAt: string
  updatedAt: string
}

export interface FormAnswer {
  fieldID: string
  value: string | boolean | number
}

export interface FormSubmission {
  _id: string
  answers: FormAnswer[]
  createdAt: string
}

export interface AuthResponse {
  token: string
  id: string
  message: string
}