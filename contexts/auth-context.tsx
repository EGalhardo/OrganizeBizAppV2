"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"

type UserMode = "Online" | "Offline"

interface AuthContextType {
  userMode: UserMode
  login: (email: string, password: string) => boolean
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Pages that are accessible when user is Offline
const PUBLIC_PAGES = ["/", "/onboarding", "/login", "/reset-password", "/signup"]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userMode, setUserMode] = useState<UserMode>("Offline")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  // First effect: hydrate from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedAuth = localStorage.getItem("userMode")
      if (storedAuth === "Online") {
        setUserMode("Online")
        setIsAuthenticated(true)
      }
      setIsHydrated(true)
    }
  }, [])

  // Second effect: redirect if offline and not on public page (only after hydration)
  useEffect(() => {
    if (isHydrated && userMode === "Offline" && !PUBLIC_PAGES.includes(pathname)) {
      router.push("/login")
    }
  }, [isHydrated, userMode, pathname, router])

  const login = (email: string, password: string): boolean => {
    if (email === "edlasiogalhardo@gmail.com" && password === "luanda2022") {
      setUserMode("Online")
      setIsAuthenticated(true)
      localStorage.setItem("userMode", "Online")
      return true
    }
    return false
  }

  const logout = () => {
    setUserMode("Offline")
    setIsAuthenticated(false)
    localStorage.removeItem("userMode")
    router.push("/login")
  }

  return <AuthContext.Provider value={{ userMode, login, logout, isAuthenticated }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
