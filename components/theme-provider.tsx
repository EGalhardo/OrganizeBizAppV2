'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ThemeProviderProps } from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  // Enforce light theme globally
  return (
    <NextThemesProvider {...props} defaultTheme="light" enableSystem={false}>
      {children}
    </NextThemesProvider>
  )
}
