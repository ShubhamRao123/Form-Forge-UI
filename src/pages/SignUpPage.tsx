import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { signup, signInWithGoogle } from '../api/auth'
import { BrandMark } from '../components/BrandMark'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { useAuth } from '../context/auth-context'

export function SignUpPage() {
  const { token, signIn } = useAuth()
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
      setError(reason instanceof Error ? reason.message : 'Could not create your account.')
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
        <span>Already have an account? <Link to="/signin">Sign in</Link></span>
      </div>
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-eyebrow"><span className="eyebrow-line" /> A FRESH START</div>
          <h1>Create your account</h1>
          <p className="auth-subtitle">Build a workspace for your next great idea.</p>
          <GoogleSignInButton
            flow="signup"
            disabled={busy}
            onCredential={(credential) => void completeSignIn(() => signInWithGoogle(credential))}
            onError={setError}
          />
          <div className="auth-divider"><span />or sign up with email<span /></div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-label">Full name
              <input autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
            </label>
            <label className="field-label">Email address
              <input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label className="field-label">Phone number
              <input autoComplete="tel" type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your phone number" />
            </label>
            <label className="field-label">Password
              <input autoComplete="new-password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
          </form>
          <p className="auth-footnote">Your details stay private and are only used for your account.</p>
        </div>
        <div className="auth-side-note">
          <span className="side-note-mark">✳</span>
          <p>Bring your ideas<br />into focus.</p>
          <span className="side-note-caption">Forms, thoughtfully put together.</span>
        </div>
      </div>
    </main>
  )
}