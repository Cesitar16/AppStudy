export const TOKEN_STORAGE_KEY = 'xano_auth_token'
export const LANGUAGE_STORAGE_KEY = 'app_language'

export const readStoredToken = () => {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export const writeStoredToken = (token: string) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export const clearStoredToken = () => {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export const readStoredLanguage = () => {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
}

export const writeStoredLanguage = (language: string) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
}