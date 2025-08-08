import type { Metadata } from "next"
import { Inter } from 'next/font/google'
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner" // Importar Toaster
import { TooltipProvider } from "@/components/ui/tooltip" // Certifique-se de que TooltipProvider está importado se for usado

const inter = Inter({ subsets: ["latin"] })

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
      <body className={inter.className}> {/* Correção aqui: className={inter.className} */}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            {/* <PageTransitionLoader /> - Comentado ou removido se não for mais necessário */}
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
