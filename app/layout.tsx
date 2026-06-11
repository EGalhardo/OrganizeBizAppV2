import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { PageTransitionLoader } from "@/components/page-transition-loader"
import { ResizeObserverFix } from "@/components/resize-observer-fix"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import { OrcamentoProvider } from "@/contexts/orcamento-context"
import { AuthProvider } from "@/contexts/auth-context"

export const metadata: Metadata = {
  title: "OrganizeBiz App",
  description: "Aplicação de gestão empresarial",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body>
        <ResizeObserverFix />
        <TooltipProvider>
          <AuthProvider>
            <OrcamentoProvider>
              <PageTransitionLoader />
              {children}
              <Toaster />
            </OrcamentoProvider>
          </AuthProvider>
        </TooltipProvider>
      </body>
    </html>
  )
}
