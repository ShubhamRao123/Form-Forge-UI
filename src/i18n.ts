import en from './locales/en/translation.json'
import hi from './locales/hi/translation.json'
import kn from './locales/kn/translation.json'
import ta from './locales/ta/translation.json'
import ml from './locales/ml/translation.json'
import te from './locales/te/translation.json'
import bn from './locales/bn/translation.json'
import mr from './locales/mr/translation.json'
import gu from './locales/gu/translation.json'

export const supportedLanguages = ['en', 'hi', 'kn', 'ta', 'ml', 'te', 'bn', 'mr', 'gu'] as const
export type Language = typeof supportedLanguages[number]
export type TranslationKey = keyof typeof en

export const translations: Record<Language, Partial<typeof en>> = { en, hi, kn, ta, ml, te, bn, mr, gu }
const languageSet: ReadonlySet<string> = new Set(supportedLanguages)

export const languageNames: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  ta: 'தமிழ்',
  ml: 'മലയാളം',
  te: 'తెలుగు',
  bn: 'বাংলা',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
}

export function isSupportedLanguage(value: string): value is Language {
  return languageSet.has(value)
}
