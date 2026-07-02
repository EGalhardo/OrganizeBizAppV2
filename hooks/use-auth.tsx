"use client"

import { createContext, useContext, useEffect, useCallback, useMemo, useReducer, useRef, type ReactNode } from "react"
import { getSupabaseClient } from "@/lib/supabase/singleton"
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

interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
}

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_AUTH"; payload: { user: User | null; session: Session | null } }
  | { type: "CLEAR_AUTH" }
  | { type: "INITIALIZE"; payload: { user: User | null; session: Session | null } }

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_AUTH":
      return {
        ...state,
        user: action.payload.user,
        session: action.payload.session,
        isLoading: false,
      }
    case "CLEAR_AUTH":
      return { user: null, session: null, isLoading: false }
    case "INITIALIZE":
      return {
        user: action.payload.user,
        session: action.payload.session,
        isLoading: false,
      }
    default:
      return state
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, dispatch] = useReducer(authReducer, {
    user: null,
    session: null,
    isLoading: true,
  })

  const router = useRouter()
  const supabase = useMemo(() => getSupabaseClient(), [])

  const isInitializedRef = useRef(false)
  const routerRef = useRef(router)
  const mountedRef = useRef(true)
  routerRef.current = router

  const handleAuthStateChange = useCallback(async (event: string, newSession: Session | null) => {
    if (!mountedRef.current) return

    console.log("[v0] [useAuth] Auth state changed:", event)

    switch (event) {
      case "SIGNED_IN":
      case "TOKEN_REFRESHED":
        dispatch({
          type: "SET_AUTH",
          payload: { user: newSession?.user ?? null, session: newSession },
        })
        break
      case "SIGNED_OUT":
        dispatch({ type: "CLEAR_AUTH" })
        routerRef.current.push("/login")
        break
      case "INITIAL_SESSION":
        dispatch({
          type: "INITIALIZE",
          payload: { user: newSession?.user ?? null, session: newSession },
        })
        break
    }
  }, [])

  useEffect(() => {
    if (isInitializedRef.current || !mountedRef.current) {
      return
    }

    let subscription: { unsubscribe: () => void } | null = null

    const initializeAuth = async () => {
      try {
        console.log("[v0] [useAuth] Initializing auth...")
        const {
          data: { session: currentSession },
          error,
        } = await supabase.auth.getSession()

        if (!mountedRef.current) return

        if (error) {
          console.error("[v0] [useAuth] Session error:", error)
          dispatch({ type: "CLEAR_AUTH" })
        } else {
          console.log("[v0] [useAuth] Session loaded:", !!currentSession)
          dispatch({
            type: "INITIALIZE",
            payload: { user: currentSession?.user ?? null, session: currentSession },
          })
        }
      } catch (error) {
        console.error("[v0] [useAuth] Auth initialization error:", error)
        if (mountedRef.current) {
          dispatch({ type: "CLEAR_AUTH" })
        }
      }
    }

    initializeAuth()
    isInitializedRef.current = true

    const { data } = supabase.auth.onAuthStateChange(handleAuthStateChange)
    subscription = data.subscription

    return () => {
      mountedRef.current = false
      if (subscription) {
        subscription.unsubscribe()
        subscription = null
      }
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error("[v0] [useAuth] Error signing out:", error)
      }
      dispatch({ type: "CLEAR_AUTH" })
      routerRef.current.push("/login")
    } catch (error) {
      console.error("[v0] [useAuth] Unexpected error during sign out:", error)
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }, [supabase])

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

      dispatch({
        type: "SET_AUTH",
        payload: { user: refreshedSession?.user ?? null, session: refreshedSession },
      })
    } catch (error) {
      console.error("[v0] [useAuth] Error refreshing session:", error)
    }
  }, [supabase])

  const isAuthenticated = useMemo(() => !!authState.user && !!authState.session, [authState.user, authState.session])

  const value = useMemo<AuthContextType>(
    () => ({
      user: authState.user,
      session: authState.session,
      isLoading: authState.isLoading,
      isAuthenticated,
      signOut,
      refreshSession,
    }),
    [authState.user, authState.session, authState.isLoading, isAuthenticated, signOut, refreshSession],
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
