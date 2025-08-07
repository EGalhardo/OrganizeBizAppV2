import type { Metadata } from "next"
import { Inter } from 'next/font/google'
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { TopHeader } from "@/components/top-header"
import { Sidebar } from "@/components/sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { PageTransitionLoader } from "@/components/page-transition-loader"
import { useIsMobile } from "@/hooks/use-mobile" // Import useIsMobile

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "OrganizeBiz",
  description: "Sua plataforma completa para gestão de negócios.",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const isMobile = useIsMobile() // Use the hook here if this were a client component

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light" // Forçando o tema claro
          enableSystem={false} // Desabilitando a detecção do sistema
          disableTransitionOnChange
        >
          <div className="flex min-h-screen w-full flex-col">
            {/* TopHeader is now a client component, so it can use useIsMobile internally */}
            <TopHeader title="OrganizeBiz" />
            <div className="flex flex-1">
              {/* Sidebar is only rendered on non-mobile */}
              {!isMobile && <Sidebar />}
              <main className="flex flex-1 flex-col overflow-auto">
                {children}
              </main>
            </div>
            {/* BottomNav is only rendered on mobile */}
            {isMobile && <BottomNav />}
          </div>
          <Toaster />
          <PageTransitionLoader />
        </ThemeProvider>
      </body>
    </html>
  )
}
