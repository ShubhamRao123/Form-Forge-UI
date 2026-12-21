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
      <div className="page-back"><Link to="/"><ArrowLeft size={15} /> {t('workspace')}</Link><span>/</span><span>{t('profile')}</span></div>
      <section className="profile-page">
        <div className="page-heading-block"><p className="page-eyebrow">{t('personalInfo')}</p><h1>{t('profile')}</h1><p>{t('profileIntro')}</p></div>
        {profileError && <div className="inline-error" role="alert">{t('profileLoadFailed')} {profileError}</div>}
        <div className="profile-card">
          <div className="profile-card-heading"><div className="profile-avatar">{initials}</div><div><h2>{user?.name || t('profile')}</h2><p>{user?.email || t('profileInfoUnavailable')}</p></div><span className="account-badge"><span /> {t('accountActive')}</span></div>
          <div className="profile-divider" />
          <div className="profile-details">
            <div className="profile-detail"><span className="profile-detail-icon"><UserRound size={17} /></span><div><small>{t('fullName')}</small><strong>{user?.name || t('notAvailable')}</strong></div></div>
            <div className="profile-detail"><span className="profile-detail-icon"><Mail size={17} /></span><div><small>{t('email')}</small><strong>{user?.email || t('notAvailable')}</strong></div></div>
            <div className="profile-detail"><span className="profile-detail-icon"><Phone size={17} /></span><div><small>{t('phoneNumber')}</small><strong>{user?.phone || t('notProvided')}</strong></div></div>
          </div>
        </div>
        <section className="profile-appearance" aria-labelledby="appearance-heading">
          <div className="appearance-copy">
            <span className="appearance-icon">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span>
            <div>
              <p className="section-kicker">{t('preferences')}</p>
              <h2 id="appearance-heading">{t('appearance')}</h2>
              <p>{t('appearanceIntro')}</p>
            </div>
          </div>
          <div className="appearance-control">
            <span>{theme === 'dark' ? t('darkMode') : t('lightMode')}</span>
            <button
              type="button"
              className="appearance-switch"
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={t('darkMode')}
              onClick={handleThemeChange}
            >
              <span />
            </button>
          </div>
        </section>
        <section className="profile-appearance profile-language" aria-labelledby="language-heading">
          <div className="appearance-copy">
            <span className="appearance-icon"><span aria-hidden="true">文</span></span>
            <div><p className="section-kicker">{t('preferences')}</p><h2 id="language-heading">{t('language')}</h2><p>{t('chooseLanguage')}</p></div>
          </div>
          <label className="language-control">
            <span className="sr-only">{t('chooseLanguage')}</span>
            <select value={language} disabled={languageSaving} onChange={(event) => {
              const nextLanguage = event.target.value
              if (isSupportedLanguage(nextLanguage)) void handleLanguageChange(nextLanguage)
            }}>
              {Object.entries(languageNames).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
            {languageSaving && <small>{t('saving')}</small>}
          </label>
          {languageError && <p className="form-error language-error" role="alert">{languageError}</p>}
        </section>
        <div className="profile-signout">
          <div><h3>{t('signOutHeading')}</h3><p>{t('signOutDescription')}</p></div>
          <button className="button button-danger-outline" onClick={handleSignOut}><LogOut size={16} /> {t('signOut')}</button>
        </div>
      </section>
    </>
  )
}