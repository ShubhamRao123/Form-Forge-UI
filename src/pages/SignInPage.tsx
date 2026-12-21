import { ArrowLeft, KeyRound, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { requestEmailCode, signin, signInWithGoogle, verifyEmailCode } from '../api/auth'
import { GoogleSignInButton } from '../components/GoogleSignInButton'
import { BrandMark } from '../components/BrandMark'
import { useAuth } from '../context/auth-context'
import { useTranslation } from '../context/i18n-context'

type SignInMode = 'password' | 'code'

export function SignInPage() {
  const { token, signIn } = useAuth()
  const { t } = useTranslation()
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
      setError(reason instanceof Error ? reason.message : t('signInFailed'))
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
        setError(reason instanceof Error ? reason.message : t('signInFailed'))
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
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_82%_45%,rgba(226,238,228,0.72),transparent_34%),#f7f8f6] px-[5.2%] dark:bg-[radial-gradient(ellipse_at_82%_45%,rgba(56,83,66,0.25),transparent_34%),var(--canvas)] max-[620px]:px-[17px]">
      <div className="flex min-h-[78px] items-center justify-between border-b border-[rgba(225,230,225,0.8)] dark:border-line max-[620px]:min-h-[63px]">
        <Link to="/" className="inline-flex"><BrandMark /></Link>
        <span className="text-[11px] text-[#828d86] max-[620px]:text-[9px]">{t('newToFormForge')} <Link className="ml-[5px] font-semibold text-green" to="/signup">{t('createAccount')}</Link></span>
      </div>
      <div className="mx-auto grid min-h-[calc(100vh-79px)] w-full max-w-[940px] grid-cols-[minmax(340px,430px)_minmax(240px,1fr)] items-center justify-between gap-20 py-12 max-[800px]:grid-cols-[minmax(320px,430px)] max-[800px]:justify-center max-[800px]:gap-0 max-[620px]:min-h-[calc(100vh-64px)] max-[620px]:py-[25px]">
        <div className="rounded-2xl border border-[#e7ebe6] bg-white/[0.93] px-[35px] pb-[27px] pt-8 shadow-[0_12px_45px_rgba(40,60,49,0.055)] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:px-[21px] max-[620px]:pb-[22px] max-[620px]:pt-[26px]">
          <div className="flex items-center gap-2 text-[9px] font-bold tracking-[1.15px] text-[#82988a]"><span className="inline-block h-px w-[17px] bg-[#87a091]" /> {t('workspaceReady')}</div>
          <h1 className="mb-1.5 mt-[14px] font-heading text-[27px] font-bold tracking-[-1px] text-[#293630] dark:text-[#e5ece8] max-[620px]:text-2xl">{t('welcomeBack')}</h1>
          <p className="mb-[22px] text-xs text-[#849089]">{t('signinSubtitle')}</p>
          <GoogleSignInButton
            flow="signin"
            disabled={busy}
            onCredential={(credential) => void completeSignIn(() => signInWithGoogle(credential))}
            onError={setError}
          />
          <div className="my-[19px] flex items-center gap-[10px] whitespace-nowrap text-[10px] text-[#a1a9a4]"><span className="h-px w-full bg-[#ecefec] dark:bg-line" />{t('orContinueWithEmail')}<span className="h-px w-full bg-[#ecefec] dark:bg-line" /></div>
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-[9px] bg-[#f3f5f2] p-1 dark:bg-[#222c26]" role="tablist" aria-label={t('signinMethod')}>
            <button type="button" className={`flex min-h-[34px] items-center justify-center gap-[7px] rounded-[7px] border-0 text-[10px] font-medium ${mode === 'password' ? 'bg-white text-[#436a55] shadow-[0_1px_5px_rgba(45,65,53,0.08)] dark:bg-paper dark:text-green' : 'bg-transparent text-[#859089]'}`} onClick={() => chooseMode('password')} role="tab" aria-selected={mode === 'password'}><KeyRound size={15} /> {t('passwordMethod')}</button>
            <button type="button" className={`flex min-h-[34px] items-center justify-center gap-[7px] rounded-[7px] border-0 text-[10px] font-medium ${mode === 'code' ? 'bg-white text-[#436a55] shadow-[0_1px_5px_rgba(45,65,53,0.08)] dark:bg-paper dark:text-green' : 'bg-transparent text-[#859089]'}`} onClick={() => chooseMode('code')} role="tab" aria-selected={mode === 'code'}><Mail size={15} /> {t('emailCodeMethod')}</button>
          </div>
          <form className="grid gap-[13px]" onSubmit={handleSubmit}>
            {codeSent && <button type="button" className="inline-flex justify-self-start items-center gap-[5px] border-0 bg-transparent p-0 text-[10px] text-[#678371]" onClick={() => setCodeSent(false)}><ArrowLeft size={14} /> {t('differentEmail')}</button>}
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('emailAddressLabel')}
              <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] disabled:opacity-60 dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled={codeSent} />
            </label>
            {mode === 'password' ? (
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('passwordLabel')}
                <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
              </label>
            ) : codeSent ? (
              <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('sixDigitCode')}
                <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} placeholder="000000" />
              </label>
            ) : (
              <p className="my-[-3px] text-[10px] text-[#8d9791]">{t('emailCodeHelp')}</p>
            )}
            {error && <p className="m-0 text-[11px] leading-6 text-[#a34f45]" role="alert">{error}</p>}
            {notice && <p className="m-0 text-[11px] leading-6 text-[#46745c]" role="status">{notice}</p>}
            <button className="mt-0.5 min-h-[41px] w-full rounded-[9px] bg-green text-[11px] font-semibold text-white hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={busy}>
              {busy ? t('pleaseWait') : mode === 'code' ? (codeSent ? t('verifySignIn') : t('sendSignInCode')) : t('signInAction')}
            </button>
          </form>
          <p className="mt-[17px] text-center text-[9px] text-[#a3aaa5]">{t('signinFootnote')}</p>
        </div>
        <div className="relative border-l border-[#dbe5dc] py-2.5 pl-[31px] max-[800px]:hidden before:absolute before:left-[-3px] before:top-0 before:h-[38px] before:w-[5px] before:rounded-[5px] before:bg-[#93af9c] before:content-['']">
          <span className="font-serif text-[42px] leading-[0.6] text-[#b0c5b6]">“</span>
          <p className="my-[13px] text-[25px] font-semibold leading-[1.3] tracking-[-0.8px] text-[#587060]">{t('questionsMake')}<br />{t('greatThings')}</p>
          <span className="text-[10px] text-[#8d9b91]">{t('bigIdeas')}</span>
        </div>
      </div>
    </main>
  )
}