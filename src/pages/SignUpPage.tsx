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
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_82%_45%,rgba(226,238,228,0.72),transparent_34%),#f7f8f6] px-[5.2%] dark:bg-[radial-gradient(ellipse_at_82%_45%,rgba(56,83,66,0.25),transparent_34%),var(--canvas)] max-[620px]:px-[17px]">
      <div className="flex min-h-[78px] items-center justify-between border-b border-[rgba(225,230,225,0.8)] dark:border-line max-[620px]:min-h-[63px]">
        <Link to="/" className="inline-flex"><BrandMark /></Link>
        <span className="text-[11px] text-[#828d86] max-[620px]:text-[9px]">{t('alreadyHaveAccount')} <Link className="ml-[5px] font-semibold text-green" to="/signin">{t('signInAction')}</Link></span>
      </div>
      <div className="mx-auto grid min-h-[calc(100vh-79px)] w-full max-w-[940px] grid-cols-[minmax(340px,430px)_minmax(240px,1fr)] items-center justify-between gap-20 py-12 max-[800px]:grid-cols-[minmax(320px,430px)] max-[800px]:justify-center max-[800px]:gap-0 max-[620px]:min-h-[calc(100vh-64px)] max-[620px]:py-[25px]">
        <div className="rounded-2xl border border-[#e7ebe6] bg-white/[0.93] px-[35px] pb-[27px] pt-8 shadow-[0_12px_45px_rgba(40,60,49,0.055)] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:px-[21px] max-[620px]:pb-[22px] max-[620px]:pt-[26px]">
          <div className="flex items-center gap-2 text-[9px] font-bold tracking-[1.15px] text-[#82988a]"><span className="inline-block h-px w-[17px] bg-[#87a091]" /> {t('freshStart')}</div>
          <h1 className="mb-1.5 mt-[14px] font-heading text-[27px] font-bold tracking-[-1px] text-[#293630] dark:text-[#e5ece8] max-[620px]:text-2xl">{t('createYourAccount')}</h1>
          <p className="mb-[22px] text-xs text-[#849089]">{t('signupSubtitle')}</p>
          <GoogleSignInButton
            flow="signup"
            disabled={busy}
            onCredential={(credential) => void completeSignIn(() => signInWithGoogle(credential))}
            onError={setError}
          />
          <div className="my-[19px] flex items-center gap-[10px] whitespace-nowrap text-[10px] text-[#a1a9a4]"><span className="h-px w-full bg-[#ecefec] dark:bg-line" />{t('orSignupWithEmail')}<span className="h-px w-full bg-[#ecefec] dark:bg-line" /></div>
          <form className="grid gap-[13px]" onSubmit={handleSubmit}>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('fullName')}
              <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('yourNamePlaceholder')} />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('emailAddressLabel')}
              <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('phoneNumber')}
              <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="tel" type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t('yourPhonePlaceholder')} />
            </label>
            <label className="grid gap-1.5 text-[10px] font-semibold text-[#4a554e]">{t('passwordLabel')}
              <input className="min-h-[39px] w-full rounded-lg border border-[#e1e6e1] bg-white px-3 text-[11px] font-normal text-[#37433c] outline-none placeholder:text-[#b0b8b3] focus:border-[#95b7a3] focus:shadow-[0_0_0_3px_rgba(82,133,103,0.1)] dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" autoComplete="new-password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('passwordHint')} />
            </label>
            {error && <p className="m-0 text-[11px] leading-6 text-[#a34f45]" role="alert">{error}</p>}
            <button className="mt-0.5 min-h-[41px] w-full rounded-[9px] bg-green text-[11px] font-semibold text-white hover:bg-green-dark disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={busy}>{busy ? t('creating') : t('createAccount')}</button>
          </form>
          <p className="mt-[17px] text-center text-[9px] text-[#a3aaa5]">{t('privacyNote')}</p>
        </div>
        <div className="relative border-l border-[#dbe5dc] py-2.5 pl-[31px] max-[800px]:hidden before:absolute before:left-[-3px] before:top-0 before:h-[38px] before:w-[5px] before:rounded-[5px] before:bg-[#93af9c] before:content-['']">
          <span className="font-serif text-[42px] leading-[0.6] text-[#b0c5b6]">✳</span>
          <p className="my-[13px] text-[25px] font-semibold leading-[1.3] tracking-[-0.8px] text-[#587060]">{t('bringIdeas')}<br />{t('intoFocus')}</p>
          <span className="text-[10px] text-[#8d9b91]">{t('formsThoughtfully')}</span>
        </div>
      </div>
    </main>
  )
}