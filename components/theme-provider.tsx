"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { type ThemeProviderProps } from "next-themes"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light" // Always default to light
      enableSystem={false} // Disable system theme detection
      forcedTheme="light" // Force light theme
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}
