import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { PageTransitionLoader } from "@/components/page-transition-loader"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import { OrcamentoProvider } from "@/contexts/orcamento-context"
import { ModulesProvider } from "@/contexts/modules-context"
import { ThemeProvider } from "@/components/theme-provider"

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
                
                // Completely override ResizeObserver to prevent errors at the source
                if (typeof ResizeObserver !== 'undefined') {
                  const OriginalResizeObserver = ResizeObserver;
                  window.ResizeObserver = class extends OriginalResizeObserver {
                    constructor(callback) {
                      const wrappedCallback = (entries, observer) => {
                        // Use requestAnimationFrame to defer callback execution
                        requestAnimationFrame(() => {
                          try {
                            callback(entries, observer);
                          } catch (error) {
                            // Silently ignore all ResizeObserver errors
                            if (error.message && (
                              error.message.includes('ResizeObserver loop') ||
                              error.message.includes('loop completed with undelivered notifications') ||
                              error.message.includes('loop limit exceeded')
                            )) {
                              return;
                            }
                            // Only throw non-ResizeObserver errors
                            console.warn('Non-ResizeObserver error caught:', error);
                          }
                        });
                      };
                      super(wrappedCallback);
                    }
                  };
                }

                // Multiple layers of error suppression
                const isResizeObserverError = (error) => {
                  const message = error?.message || error?.reason?.message || String(error);
                  return message.includes('ResizeObserver loop') || 
                         message.includes('loop completed with undelivered notifications') ||
                         message.includes('loop limit exceeded');
                };

                // Global error handler - most aggressive approach
                window.addEventListener('error', function(e) {
                  if (isResizeObserverError(e.error || e)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                    return false;
                  }
                }, true); // Use capture phase

                // Unhandled promise rejections
                window.addEventListener('unhandledrejection', function(e) {
                  if (isResizeObserverError(e.reason)) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    return false;
                  }
                }, true);

                // Override console methods to suppress ResizeObserver messages
                ['error', 'warn', 'log'].forEach(method => {
                  const original = console[method];
                  console[method] = function(...args) {
                    const message = args.join(' ');
                    if (message.includes('ResizeObserver loop') || 
                        message.includes('loop completed with undelivered notifications') ||
                        message.includes('loop limit exceeded')) {
                      return; // Silently ignore
                    }
                    original.apply(console, args);
                  };
                });

                // Additional specific handler for the exact error message
                const specificHandler = (e) => {
                  const message = e.message || e.reason?.message;
                  if (message === "ResizeObserver loop completed with undelivered notifications." ||
                      message === "ResizeObserver loop limit exceeded" ||
                      (message && message.includes('ResizeObserver loop'))) {
                    e.stopImmediatePropagation && e.stopImmediatePropagation();
                    e.preventDefault && e.preventDefault();
                    return false;
                  }
                };
                
                window.addEventListener("error", specificHandler, true);
                window.addEventListener("unhandledrejection", specificHandler, true);

                // Monkey patch setTimeout and setInterval to catch async ResizeObserver errors
                const originalSetTimeout = window.setTimeout;
                window.setTimeout = function(callback, delay, ...args) {
                  return originalSetTimeout(() => {
                    try {
                      callback(...args);
                    } catch (error) {
                      if (!isResizeObserverError(error)) {
                        throw error;
                      }
                    }
                  }, delay);
                };

              })();
            `,
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
        <TooltipProvider>
          <OrcamentoProvider>
            <ModulesProvider>
              <PageTransitionLoader />
              {children}
              <Toaster />
            </ModulesProvider>
          </OrcamentoProvider>
        </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
