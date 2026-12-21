import { ArrowLeft, KeyRound, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { requestEmailCode, signin, signInWithGoogle, verifyEmailCode } from '../api/auth'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { BrandMark } from '../components/BrandMark'
import { useAuth } from '../context/auth-context'

type SignInMode = 'password' | 'code'

export function SignInPage() {
  const { token, signIn } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<SignInMode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  if (token) return <Navigate to="/" replace />

  async function completeSignIn(operation: () => Promise<{ token: string }>) {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await operation()
      signIn(response.token)
      navigate('/', { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sign-in failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === 'password') {
      await completeSignIn(() => signin({ email: email.trim(), password }))
    } else if (codeSent) {
      await completeSignIn(() => verifyEmailCode(email.trim(), otp.trim()))
    } else {
      setError('')
      setNotice('')
      setBusy(true)
      try {
        const response = await requestEmailCode(email.trim())
        setCodeSent(true)
        setNotice(response.message)
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Could not request a sign-in code.')
      } finally {
        setBusy(false)
      }
    }
  }

  function chooseMode(nextMode: SignInMode) {
    setMode(nextMode)
    setCodeSent(false)
    setOtp('')
    setError('')
    setNotice('')
  }

  return (
    <main className="auth-page">
      <div className="auth-topline">
        <Link to="/" className="auth-brand"><BrandMark /></Link>
        <span>New to FormForge? <Link to="/signup">Create an account</Link></span>
      </div>
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-eyebrow"><span className="eyebrow-line" /> YOUR WORKSPACE, READY</div>
          <h1>Welcome back</h1>
          <p className="auth-subtitle">Sign in to pick up where you left off.</p>
          <GoogleSignInButton
            flow="signin"
            disabled={busy}
            onCredential={(credential) => void completeSignIn(() => signInWithGoogle(credential))}
            onError={setError}
          />
          <div className="auth-divider"><span />or continue with email<span /></div>
          <div className="auth-tabs" role="tablist" aria-label="Sign-in method">
            <button type="button" className={mode === 'password' ? 'selected' : ''} onClick={() => chooseMode('password')} role="tab" aria-selected={mode === 'password'}><KeyRound size={15} /> Password</button>
            <button type="button" className={mode === 'code' ? 'selected' : ''} onClick={() => chooseMode('code')} role="tab" aria-selected={mode === 'code'}><Mail size={15} /> Email code</button>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            {codeSent && <button type="button" className="back-link" onClick={() => setCodeSent(false)}><ArrowLeft size={14} /> Use a different email</button>}
            <label className="field-label">Email address
              <input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled={codeSent} />
            </label>
            {mode === 'password' ? (
              <label className="field-label">Password
                <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
              </label>
            ) : codeSent ? (
              <label className="field-label">6-digit sign-in code
                <input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} placeholder="000000" />
              </label>
            ) : (
              <p className="field-help">We’ll email you a secure, one-time sign-in code.</p>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            {notice && <p className="form-notice" role="status">{notice}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'code' ? (codeSent ? 'Verify and sign in' : 'Send sign-in code') : 'Sign in'}
            </button>
          </form>
          <p className="auth-footnote">By continuing, you agree to keep your workspace secure.</p>
        </div>
        <div className="auth-side-note">
          <span className="side-note-mark">“</span>
          <p>Good questions make<br />great things happen.</p>
          <span className="side-note-caption">A little structure for big ideas.</span>
        </div>
      </div>
    </main>
  )
}