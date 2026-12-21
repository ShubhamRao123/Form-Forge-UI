import { useEffect, useRef } from 'react'

interface GoogleCredentialResponse {
  credential: string
}

interface GoogleIdApi {
  initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void
  renderButton: (element: HTMLElement, options: { theme: string; size: string; shape: string; width: number }) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } }
  }
}

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => void
  onError: (message: string) => void
  disabled?: boolean
}

export function GoogleSignInButton({ onCredential, onError, disabled = false }: GoogleSignInButtonProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const credentialHandler = useRef(onCredential)
  const errorHandler = useRef(onError)
  const unavailable = !import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    credentialHandler.current = onCredential
    errorHandler.current = onError
  }, [onCredential, onError])

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || !mountRef.current) return

    let active = true
    const renderGoogleButton = () => {
      if (!active || !mountRef.current || !window.google) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => credentialHandler.current(response.credential),
      })
      window.google.accounts.id.renderButton(mountRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: Math.max(220, Math.min(380, mountRef.current.clientWidth)),
      })
    }

    let script = document.querySelector<HTMLScriptElement>('script[data-google-identity]')
    if (window.google) {
      renderGoogleButton()
    } else if (script) {
      script.addEventListener('load', renderGoogleButton)
      script.addEventListener('error', () => errorHandler.current('Google sign-in could not be loaded.'))
    } else {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      script.addEventListener('load', renderGoogleButton)
      script.addEventListener('error', () => errorHandler.current('Google sign-in could not be loaded.'))
      document.head.appendChild(script)
    }

    return () => {
      active = false
    }
  }, [])

  if (unavailable) {
    return <p className="google-unavailable">Google sign-in needs a client ID in your frontend environment.</p>
  }

  return <div className={`google-button${disabled ? ' is-disabled' : ''}`} ref={mountRef} aria-disabled={disabled} />
}