import type \{ Metadata \} from "next"
import { Inter } from 'next/font/google'
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner" // Importar Toaster

const inter = Inter(\{ subsets: ["latin"] \})

export const metadata: Metadata = \{
  title: "OrganizeBiz",
  description: "Sua plataforma completa para gestão de negócios.",
\}

export default function RootLayout(\{
  children,
\}: Readonly<\{
  children: React.ReactNode
\}>) \{
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className=\{inter.className\}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          \{children\}
          <Toaster /> \{/* Adicionar o Toaster aqui */\}
        </ThemeProvider>
      </body>
    </html>
  )
\}
