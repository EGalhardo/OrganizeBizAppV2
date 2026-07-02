"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Loader2 } from "lucide-react"

interface AuthGuardProps {
  children: ReactNode
  fallback?: ReactNode
  redirectTo?: string
  requireAuth?: boolean
}

export function AuthGuard({ children, fallback, redirectTo = "/login", requireAuth = true }: AuthGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isLoading) return

    if (requireAuth && !isAuthenticated) {
      console.log("[AuthGuard] User not authenticated, redirecting to:", redirectTo)
      router.push(redirectTo)
      return
    }

    if (!requireAuth && isAuthenticated) {
      // If user is authenticated but trying to access auth pages, redirect to dashboard
      const authPages = ["/login", "/signup", "/reset-password", "/redefinir-senha"]
      if (authPages.includes(pathname)) {
        console.log("[AuthGuard] User authenticated, redirecting to dashboard")
        router.push("/inicio")
        return
      }
      // Allow splash screen (/) to show even for authenticated users
      // The splash screen will handle its own redirection logic
    }
  }, [isAuthenticated, isLoading, requireAuth, router, redirectTo, pathname])

  if (isLoading) {
    if (fallback) {
      return <>{fallback}</>
    }

    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>
    }
    return null // Will redirect in useEffect
  }

  // Agora permite que a splash screen seja exibida mesmo para usuários autenticados

  return <>{children}</>
}

export function ProtectedRoute({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <AuthGuard requireAuth={true} fallback={fallback}>
      {children}
    </AuthGuard>
  )
}

export function PublicRoute({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <AuthGuard requireAuth={false} fallback={fallback}>
      {children}
    </AuthGuard>
  )
}
