'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { readStoredLanguage, writeStoredLanguage } from '@/lib/xano/storage'

type LanguageOption = 'es' | 'en'

type LanguageContextValue = {
  language: LanguageOption
  setLanguage: (language: LanguageOption) => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export const LanguageProvider = ({ children }: PropsWithChildren) => {
  const [language, setLanguageState] = useState<LanguageOption>('es')

  useEffect(() => {
    const stored = readStoredLanguage()
    if (stored === 'es' || stored === 'en') {
      setLanguageState(stored)
    }
  }, [])

  const setLanguage = (next: LanguageOption) => {
    setLanguageState(next)
    writeStoredLanguage(next)
  }

  const value = useMemo(() => ({ language, setLanguage }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
