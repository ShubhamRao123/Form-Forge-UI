export type AppTheme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'formforge_theme'

export function getStoredTheme(): AppTheme {
  return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: AppTheme) {
  document.documentElement.dataset.theme = theme
  localStorage.setItem(THEME_STORAGE_KEY, theme)
}
