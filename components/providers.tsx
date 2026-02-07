'use client'

import type { PropsWithChildren } from 'react'
import { AuthProvider } from '@/hooks/use-auth'
import { LanguageProvider } from '@/hooks/use-language'

export const Providers = ({ children }: PropsWithChildren) => {
  return (
    <AuthProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </AuthProvider>
  )
}
