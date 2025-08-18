"use client"

import { createContext, useContext, useEffect, useState, useCallback, useMemo, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User, Session } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    let mounted = true

    const initializeAuth = async () => {
      try {
        console.log("[v0] [useAuth] Initializing auth...")
        const {
          data: { session: currentSession },
          error,
        } = await supabase.auth.getSession()

        if (!mounted) return

        if (error) {
          console.error("[v0] [useAuth] Session error:", error)
          setSession(null)
          setUser(null)
        } else {
          console.log("[v0] [useAuth] Session loaded:", !!currentSession)
          setSession(currentSession)
          setUser(currentSession?.user ?? null)
        }
      } catch (error) {
        console.error("[v0] [useAuth] Auth initialization error:", error)
        if (mounted) {
          setSession(null)
          setUser(null)
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return

      console.log("[v0] [useAuth] Auth state changed:", event)

      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        setSession(newSession)
        setUser(newSession?.user ?? null)
        setIsLoading(false)
      } else if (event === "SIGNED_OUT") {
        setSession(null)
        setUser(null)
        setIsLoading(false)
        router.push("/login")
      } else if (event === "INITIAL_SESSION") {
        if (!session) {
          setSession(newSession)
          setUser(newSession?.user ?? null)
        }
        setIsLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [supabase, router])

  const signOut = useCallback(async () => {
    try {
      setIsLoading(true)
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error("[v0] [useAuth] Error signing out:", error)
      }
      setUser(null)
      setSession(null)
      router.push("/login")
    } catch (error) {
      console.error("[v0] [useAuth] Unexpected error during sign out:", error)
    } finally {
      setIsLoading(false)
    }
  }, [supabase, router])

  const refreshSession = useCallback(async () => {
    try {
      const {
        data: { session: refreshedSession },
        error,
      } = await supabase.auth.refreshSession()

      if (error) {
        console.error("[v0] [useAuth] Error refreshing session:", error)
        return
      }

      setSession(refreshedSession)
      setUser(refreshedSession?.user ?? null)
    } catch (error) {
      console.error("[v0] [useAuth] Error refreshing session:", error)
    }
  }, [supabase])

  const isAuthenticated = useMemo(() => !!user && !!session, [user, session])

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      session,
      isLoading,
      isAuthenticated,
      signOut,
      refreshSession,
    }),
    [user, session, isLoading, isAuthenticated, signOut, refreshSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function useAuthStatus() {
  const { isAuthenticated, isLoading, user } = useAuth()
  return { isAuthenticated, isLoading, user }
}
