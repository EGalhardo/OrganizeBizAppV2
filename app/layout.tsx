import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { PageTransitionLoader } from "@/components/page-transition-loader"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/hooks/use-auth"
import { PerformanceMonitor } from "@/components/performance-monitor"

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
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                
                // Wrap the original ResizeObserver to catch errors at the source
                if (typeof ResizeObserver !== 'undefined') {
                  const OriginalResizeObserver = ResizeObserver;
                  window.ResizeObserver = class extends OriginalResizeObserver {
                    constructor(callback) {
                      const wrappedCallback = (entries, observer) => {
                        try {
                          callback(entries, observer);
                        } catch (error) {
                          if (error.message && error.message.includes('ResizeObserver loop')) {
                            // Silently ignore ResizeObserver loop errors
                            return;
                          }
                          throw error;
                        }
                      };
                      super(wrappedCallback);
                    }
                  };
                }

                // Global error handlers
                const suppressResizeObserverError = (error) => {
                  const errorMessage = error.message || error.reason?.message || String(error);
                  return errorMessage.includes('ResizeObserver loop') || 
                         errorMessage.includes('ResizeObserver loop completed with undelivered notifications');
                };

                // Handle window errors
                window.addEventListener('error', function(e) {
                  if (suppressResizeObserverError(e)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    return false;
                  }
                });

                // Handle unhandled promise rejections
                window.addEventListener('unhandledrejection', function(e) {
                  if (suppressResizeObserverError(e)) {
                    e.preventDefault();
                    return false;
                  }
                });

                // Override console.error
                const originalConsoleError = console.error;
                console.error = function(...args) {
                  const errorString = args.join(' ');
                  if (errorString.includes('ResizeObserver loop') || 
                      errorString.includes('ResizeObserver loop completed with undelivered notifications')) {
                    return;
                  }
                  originalConsoleError.apply(console, args);
                };

                // Also override console.warn for completeness
                const originalConsoleWarn = console.warn;
                console.warn = function(...args) {
                  const warnString = args.join(' ');
                  if (warnString.includes('ResizeObserver loop') || 
                      warnString.includes('ResizeObserver loop completed with undelivered notifications')) {
                    return;
                  }
                  originalConsoleWarn.apply(console, args);
                };
              })();
            `,
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <AuthProvider>
              <PerformanceMonitor />
              <PageTransitionLoader />
              {children}
              <Toaster />
            </AuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
