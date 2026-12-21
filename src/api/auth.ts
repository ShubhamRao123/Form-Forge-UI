import { apiRequest } from './client'
import type { AuthResponse, UserProfile } from '../types'

export interface SignupInput {
  name: string
  email: string
  phone: string
  password: string
}

export interface SigninInput {
  email: string
  password: string
}

export function signup(input: SignupInput) {
  return apiRequest<AuthResponse>('/user/signup', {
    method: 'POST',
    authenticated: false,
    body: JSON.stringify(input),
  })
}

export function signin(input: SigninInput) {
  return apiRequest<AuthResponse>('/user/signin', {
    method: 'POST',
    authenticated: false,
    body: JSON.stringify(input),
  })
}

export function requestEmailCode(email: string) {
  return apiRequest<{ message: string }>('/user/otp/request', {
    method: 'POST',
    authenticated: false,
    body: JSON.stringify({ email }),
  })
}

export function verifyEmailCode(email: string, otp: string) {
  return apiRequest<AuthResponse>('/user/otp/verify', {
    method: 'POST',
    authenticated: false,
    body: JSON.stringify({ email, otp }),
  })
}

export function signInWithGoogle(credential: string) {
  return apiRequest<AuthResponse>('/user/google', {
    method: 'POST',
    authenticated: false,
    body: JSON.stringify({ credential }),
  })
}

export async function getProfile() {
  const response = await apiRequest<{ user: UserProfile }>('/user/profile')
  return response.user
}

export async function updateLanguage(language: string) {
  const response = await apiRequest<{ user: UserProfile }>('/user/profile/language', {
    method: 'PATCH',
    body: JSON.stringify({ language }),
  })
  return response.user
}
