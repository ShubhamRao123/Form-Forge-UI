import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from './auth-context'
import { I18nContext } from './i18n-context'
import type { I18nContextValue } from './i18n-context'
import { isSupportedLanguage, translations } from '../i18n'
import type { Language } from '../i18n'
import en from '../locales/en/translation.json'

export function I18nProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [storedLanguage, setStoredLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem('formforge_language')
    return stored && isSupportedLanguage(stored) ? stored : 'en'
  })
  const language = user?.language && isSupportedLanguage(user.language) ? user.language : storedLanguage

  const setLanguage = useCallback((nextLanguage: Language) => {
    localStorage.setItem('formforge_language', nextLanguage)
    setStoredLanguage(nextLanguage)
  }, [])

  const value = useMemo<I18nContextValue>(() => ({
    language,
    setLanguage,
    t: (key) => translations[language][key] || en[key],
  }), [language, setLanguage])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
