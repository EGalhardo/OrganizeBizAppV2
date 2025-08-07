'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ThemeProviderProps } from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light" // Força o tema claro como padrão
      forcedTheme="light" // Força o tema claro, desativando o modo escuro
      enableSystem={false} // Desabilita a detecção do tema do sistema
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
