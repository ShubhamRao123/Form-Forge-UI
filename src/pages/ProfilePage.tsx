import { ArrowLeft, LogOut, Mail, Moon, Phone, Sun, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { applyTheme, getStoredTheme } from '../theme'
import { updateLanguage } from '../api/auth'
import { useTranslation } from '../context/i18n-context'
import { isSupportedLanguage, languageNames } from '../i18n'
import type { Language } from '../i18n'

export function ProfilePage() {
  const { user, signOut, profileError, updateUser } = useAuth()
  const { language, setLanguage, t } = useTranslation()
  const navigate = useNavigate()
  const [theme, setTheme] = useState(getStoredTheme)
  const [languageSaving, setLanguageSaving] = useState(false)
  const [languageError, setLanguageError] = useState('')
  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U'

  function handleSignOut() {
    signOut()
    navigate('/signin', { replace: true })
  }

  function handleThemeChange() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(nextTheme)
    setTheme(nextTheme)
  }

  async function handleLanguageChange(nextLanguage: Language) {
    setLanguageSaving(true)
    setLanguageError('')
    try {
      const updatedProfile = await updateLanguage(nextLanguage)
      updateUser(updatedProfile)
      setLanguage(nextLanguage)
    } catch (reason) {
      setLanguageError(reason instanceof Error ? reason.message : t('languageUpdateFailed'))
    } finally {
      setLanguageSaving(false)
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-2.5 text-[11px] text-[#a0a9a4]"><Link className="inline-flex items-center gap-1.5 text-[#6f7b75] hover:text-green" to="/"><ArrowLeft size={15} /> {t('workspace')}</Link><span>/</span><span>{t('profile')}</span></div>
      <section className="mx-auto mt-3 max-w-[760px]">
        <div className="mb-6"><p className="mb-2 text-[10px] font-bold tracking-[1.15px] text-[#6d8b7d]">{t('personalInfo')}</p><h1 className="m-0 font-heading text-[32px] font-bold tracking-[-1.6px] text-[#26332e] dark:text-ink">{t('profile')}</h1><p className="mt-2 text-sm text-[#828c86]">{t('profileIntro')}</p></div>
        {profileError && <div className="my-3 flex items-center gap-[14px] rounded-[9px] border border-[#f0d7d1] bg-[#fff8f6] p-3.5 text-xs text-[#954c43]" role="alert">{t('profileLoadFailed')} {profileError}</div>}
        <div className="rounded-[13px] border border-line bg-white px-6 pb-[18px] pt-[23px] dark:border-[#303b35] dark:bg-[#1c2420]">
          <div className="flex items-center gap-[14px]"><div className="grid size-[53px] shrink-0 place-items-center rounded-full bg-[#dcece4] text-[15px] font-bold text-green dark:bg-[#30483a] dark:text-[#c1e0cf]">{initials}</div><div><h2 className="mb-1 m-0 text-lg text-[#3a453f] dark:text-[#e5ece8]">{user?.name || t('profile')}</h2><p className="m-0 text-[13px] text-[#8b948f] dark:text-[#a1ada6]">{user?.email || t('profileInfoUnavailable')}</p></div><span className="ml-auto inline-flex items-center gap-[7px] text-xs text-[#728078]"><span className="size-1.5 rounded-full bg-[#6da78f]" /> {t('accountActive')}</span></div>
          <div className="my-[21px] h-px bg-[#edf0ed] dark:bg-line" />
          <div className="grid grid-cols-3 gap-[14px] pt-[14px] max-[620px]:grid-cols-1">
            <div className="flex min-w-0 items-start gap-[9px]"><span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#f1f4f0] text-[#74857b] dark:bg-[#2a3930]"><UserRound size={17} /></span><div className="grid min-w-0 gap-[5px] pt-px"><small className="text-[11px] text-[#9aa39e]">{t('fullName')}</small><strong className="break-words text-[13px] font-semibold text-[#536057] dark:text-ink">{user?.name || t('notAvailable')}</strong></div></div>
            <div className="flex min-w-0 items-start gap-[9px]"><span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#f1f4f0] text-[#74857b] dark:bg-[#2a3930]"><Mail size={17} /></span><div className="grid min-w-0 gap-[5px] pt-px"><small className="text-[11px] text-[#9aa39e]">{t('email')}</small><strong className="break-words text-[13px] font-semibold text-[#536057] dark:text-ink">{user?.email || t('notAvailable')}</strong></div></div>
            <div className="flex min-w-0 items-start gap-[9px]"><span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#f1f4f0] text-[#74857b] dark:bg-[#2a3930]"><Phone size={17} /></span><div className="grid min-w-0 gap-[5px] pt-px"><small className="text-[11px] text-[#9aa39e]">{t('phoneNumber')}</small><strong className="break-words text-[13px] font-semibold text-[#536057] dark:text-ink">{user?.phone || t('notProvided')}</strong></div></div>
          </div>
        </div>
        <section className="mt-[14px] flex items-center justify-between gap-[18px] rounded-xl border border-line bg-paper px-[22px] py-[19px] dark:border-[#303b35] dark:bg-[#1c2420] max-[700px]:p-4 max-[420px]:items-start max-[420px]:flex-col" aria-labelledby="appearance-heading">
          <div className="flex items-center gap-3">
            <span className="grid size-[39px] shrink-0 place-items-center rounded-[10px] bg-green-soft text-green">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span>
            <div>
              <p className="mb-[3px] text-[9px] font-bold tracking-[1px] text-[#9aa39f]">{t('preferences')}</p>
              <h2 className="m-0 text-[15px] text-[#242c2a] dark:text-[#e5ece8]" id="appearance-heading">{t('appearance')}</h2>
              <p className="mt-1 text-xs text-muted">{t('appearanceIntro')}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 whitespace-nowrap text-xs text-muted max-[420px]:w-full max-[420px]:justify-between max-[420px]:pl-[51px]">
            <span>{theme === 'dark' ? t('darkMode') : t('lightMode')}</span>
            <button
              type="button"
              className={`relative h-6 w-[42px] rounded-[20px] border-0 p-[3px] transition-colors ${theme === 'dark' ? 'bg-green' : 'bg-[#cbd2cd]'}`}
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={t('darkMode')}
              onClick={handleThemeChange}
            >
              <span className={`block size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.16)] transition-transform ${theme === 'dark' ? 'translate-x-[18px]' : ''}`} />
            </button>
          </div>
        </section>
        <section className="mt-[14px] grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[18px] rounded-xl border border-line bg-paper px-[22px] py-[19px] dark:border-[#303b35] dark:bg-[#1c2420] max-[700px]:p-4 max-[560px]:grid-cols-1 max-[420px]:items-start" aria-labelledby="language-heading">
          <div className="flex items-center gap-3">
            <span className="grid size-[39px] shrink-0 place-items-center rounded-[10px] bg-green-soft text-green"><span aria-hidden="true">文</span></span>
            <div><p className="mb-[3px] text-[9px] font-bold tracking-[1px] text-[#9aa39f]">{t('preferences')}</p><h2 className="m-0 text-[15px] text-[#242c2a] dark:text-[#e5ece8]" id="language-heading">{t('language')}</h2><p className="mt-1 text-xs text-muted">{t('chooseLanguage')}</p></div>
          </div>
          <label className="flex items-center gap-2.5 max-[560px]:w-full">
            <span className="sr-only">{t('chooseLanguage')}</span>
            <select className="h-[42px] min-w-[180px] rounded-lg border border-line bg-paper px-3 text-ink max-[560px]:w-full dark:border-[#303b35] dark:bg-[#171e1a] dark:text-[#e5ece8]" value={language} disabled={languageSaving} onChange={(event) => {
              const nextLanguage = event.target.value
              if (isSupportedLanguage(nextLanguage)) void handleLanguageChange(nextLanguage)
            }}>
              {Object.entries(languageNames).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
            {languageSaving && <small className="text-muted">{t('saving')}</small>}
          </label>
          {languageError && <p className="col-span-full m-0 text-[11px] text-[#a34f45]" role="alert">{languageError}</p>}
        </section>
        <div className="mt-[17px] flex items-center justify-between gap-4 rounded-xl border border-line bg-white px-5 py-[17px] dark:border-[#303b35] dark:bg-[#1c2420] max-[620px]:items-start max-[620px]:flex-col">
          <div><h3 className="mb-1 text-sm font-semibold text-[#47524c] dark:text-[#e5ece8]">{t('signOutHeading')}</h3><p className="text-xs text-[#919a95] dark:text-[#a1ada6]">{t('signOutDescription')}</p></div>
          <button className="inline-flex min-h-[35px] items-center justify-center gap-[9px] rounded-[9px] border border-[#efd7d3] bg-white px-4 text-[13px] font-semibold text-[#a64c43] hover:border-[#b42318] hover:bg-[#b42318] hover:text-white dark:border-line dark:bg-paper" onClick={handleSignOut}><LogOut size={16} /> {t('signOut')}</button>
        </div>
      </section>
    </>
  )
}