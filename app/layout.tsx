import type { Metadata } from "next"
import { Inter } from 'next/font/google'
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner" // Importar Toaster

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "OrganizeBiz",
  description: "Plataforma de gestão para empreendedores",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}> {/* Corrigido: removido o segundo par de chaves */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster /> {/* Adicionado o Toaster aqui */}
        </ThemeProvider>
      </body>
    </html>
  )
}
