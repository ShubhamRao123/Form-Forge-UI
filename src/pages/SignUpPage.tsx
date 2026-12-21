import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { signup, signInWithGoogle } from '../api/auth'
import { BrandMark } from '../components/BrandMark'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'

export function SignUpPage() {
  const { token, signIn } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (token) return <Navigate to="/" replace />

  async function completeSignIn(operation: () => Promise<{ token: string }>) {
    setError('')
    setBusy(true)
    try {
      const response = await operation()
      signIn(response.token)
      navigate('/', { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('signUpFailed'))
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void completeSignIn(() => signup({ name: name.trim(), email: email.trim(), phone: phone.trim(), password }))
  }

  return (
    <main className="auth-page">
      <div className="auth-topline">
        <Link to="/" className="auth-brand"><BrandMark /></Link>
        <span>{t('alreadyHaveAccount')} <Link to="/signin">{t('signInAction')}</Link></span>
      </div>
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-eyebrow"><span className="eyebrow-line" /> {t('freshStart')}</div>
          <h1>{t('createYourAccount')}</h1>
          <p className="auth-subtitle">{t('signupSubtitle')}</p>
          <GoogleSignInButton
            flow="signup"
            disabled={busy}
            onCredential={(credential) => void completeSignIn(() => signInWithGoogle(credential))}
            onError={setError}
          />
          <div className="auth-divider"><span />{t('orSignupWithEmail')}<span /></div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label">{t('fullName')}
              <input autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('yourNamePlaceholder')} />
            </label>
            <label className="field-label">{t('emailAddressLabel')}
              <input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label className="field-label">{t('phoneNumber')}
              <input autoComplete="tel" type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t('yourPhonePlaceholder')} />
            </label>
            <label className="field-label">{t('passwordLabel')}
              <input autoComplete="new-password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('passwordHint')} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? t('creating') : t('createAccount')}</button>
          </form>
          <p className="auth-footnote">{t('privacyNote')}</p>
        </div>
        <div className="auth-side-note">
          <span className="side-note-mark">✳</span>
          <p>{t('bringIdeas')}<br />{t('intoFocus')}</p>
          <span className="side-note-caption">{t('formsThoughtfully')}</span>
        </div>
      </div>
    </main>
  )
}