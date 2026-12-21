import { useEffect, useRef } from 'react'
import { useTranslation } from '../context/i18n-context'

interface GoogleCredentialResponse {
  credential: string
}

interface GoogleIdApi {
  initialize: (options: {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    ux_mode?: 'popup' | 'redirect'
  }) => void
  renderButton: (
    element: HTMLElement,
    options: {
      theme: 'outline' | 'filled_black'
      size: string
      shape: string
      text: 'signin_with' | 'signup_with'
      width: number
      logo_alignment?: 'left' | 'center'
    },
  ) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } }
  }
}

interface GoogleSignInButtonProps {
  flow: 'signin' | 'signup'
  onCredential: (credential: string) => void
  onError: (message: string) => void
  disabled?: boolean
}

export function GoogleSignInButton({ flow, onCredential, onError, disabled = false }: GoogleSignInButtonProps) {
  const { t } = useTranslation()
  const mountRef = useRef<HTMLDivElement>(null)
  const credentialHandler = useRef(onCredential)
  const errorHandler = useRef(onError)
  const loadErrorMessage = useRef(t('googleLoadFailed'))
  const unavailable = !import.meta.env.VITE_GOOGLE_CLIENT_ID

  useEffect(() => {
    credentialHandler.current = onCredential
    errorHandler.current = onError
    loadErrorMessage.current = t('googleLoadFailed')
  }, [onCredential, onError, t])

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || !mountRef.current) return

    let active = true
    const renderGoogleButton = () => {
      if (!active || !mountRef.current || !window.google) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => credentialHandler.current(response.credential),
        ux_mode: 'popup',
        // don't call renderButton at all
      })
      const isDark = () => {
        const el = document.documentElement
        if (
          el.dataset.theme === 'light' ||
          el.classList.contains('light') ||
          document.body.classList.contains('light')
        ) {
          return false
        }
        if (
          el.dataset.theme === 'dark' ||
          el.classList.contains('dark') ||
          document.body.classList.contains('dark')
        ) {
          return true
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches
      }

      mountRef.current.innerHTML = ''
      window.google.accounts.id.renderButton(mountRef.current, {
      theme: isDark() ? 'filled_black' : 'outline',
      size: 'large',
      shape: 'pill',
      text: flow === 'signup' ? 'signup_with' : 'signin_with',
      width: Math.max(220, Math.min(380, mountRef.current.clientWidth)),
      logo_alignment: 'center',
    })
    }

    const themeObserver = new MutationObserver(renderGoogleButton)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    })
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    })

    let script = document.querySelector<HTMLScriptElement>('script[data-google-identity]')
    if (window.google) {
      renderGoogleButton()
    } else if (script) {
      script.addEventListener('load', renderGoogleButton)
      script.addEventListener('error', () => errorHandler.current(loadErrorMessage.current))
    } else {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      script.addEventListener('load', renderGoogleButton)
      script.addEventListener('error', () => errorHandler.current(loadErrorMessage.current))
      document.head.appendChild(script)
    }

    return () => {
      active = false
      themeObserver.disconnect()
    }
  }, [flow])

  if (unavailable) {
    return <p className="m-0 rounded-lg border border-[#e8ece8] bg-[#fafbfa] px-[14px] py-3 text-center text-[10px] text-[#8a948e] dark:border-line dark:bg-paper">{t('googleNotConfigured')}</p>
  }

  return (
    <div className="flex min-h-[44px] items-center justify-center overflow-hidden rounded-[22px] bg-transparent" aria-disabled={disabled}>
      <div
        className="flex min-h-[44px] w-full items-center justify-center overflow-hidden rounded-[22px] [&_iframe]:max-w-full [&_iframe]:rounded-[22px]"
        ref={mountRef}
        style={disabled ? { pointerEvents: 'none', opacity: 0.6 } : undefined}
      />
    </div>
  ) 
}