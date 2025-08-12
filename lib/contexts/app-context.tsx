"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

interface UserProfile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  subscription_plan?: string
  subscription_status?: string
  created_at: string
}

interface AppContextType {
  // User & Auth
  user: User | null
  userProfile: UserProfile | null
  isLoading: boolean

  // Business Data
  businessData: {
    totalRevenue: number
    monthlyGoals: number
    completedTasks: number
    pendingPayments: number
  }

  // Navigation & UI
  currentPage: string
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void

  // Actions
  refreshUserData: () => Promise<void>
  updateBusinessData: (data: Partial<AppContextType["businessData"]>) => void
  setCurrentPage: (page: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [businessData, setBusinessData] = useState({
    totalRevenue: 0,
    monthlyGoals: 0,
    completedTasks: 0,
    pendingPayments: 0,
  })

  const supabase = getSupabaseClient()

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        setUser(session?.user ?? null)

        if (session?.user) {
          await fetchUserProfile(session.user.id)
          await fetchBusinessData(session.user.id)
        }
      } catch (error) {
        console.error("Error initializing auth:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)

      if (session?.user) {
        await fetchUserProfile(session.user.id)
        await fetchBusinessData(session.user.id)
      } else {
        setUserProfile(null)
        setBusinessData({
          totalRevenue: 0,
          monthlyGoals: 0,
          completedTasks: 0,
          pendingPayments: 0,
        })
      }
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single()

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching user profile:", error)
        return
      }

      setUserProfile(data)
    } catch (error) {
      console.error("Error fetching user profile:", error)
    }
  }

  const fetchBusinessData = async (userId: string) => {
    try {
      const [revenueData, goalsData, tasksData, paymentsData] = await Promise.all([
        supabase.from("transactions").select("amount").eq("user_id", userId).eq("type", "income"),
        supabase.from("goals").select("target_amount, current_amount").eq("user_id", userId),
        supabase.from("tasks").select("status").eq("user_id", userId),
        supabase.from("payments").select("amount, status").eq("user_id", userId).eq("status", "pending"),
      ])

      const totalRevenue = revenueData.data?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0
      const monthlyGoals = goalsData.data?.reduce((sum, goal) => sum + (goal.target_amount || 0), 0) || 0
      const completedTasks = tasksData.data?.filter((task) => task.status === "completed").length || 0
      const pendingPayments = paymentsData.data?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0

      setBusinessData({
        totalRevenue,
        monthlyGoals,
        completedTasks,
        pendingPayments,
      })
    } catch (error) {
      console.error("Error fetching business data:", error)
    }
  }

  const refreshUserData = async () => {
    if (!user) return

    setIsLoading(true)
    await Promise.all([fetchUserProfile(user.id), fetchBusinessData(user.id)])
    setIsLoading(false)
  }

  const updateBusinessData = (data: Partial<AppContextType["businessData"]>) => {
    setBusinessData((prev) => ({ ...prev, ...data }))
  }

  const value: AppContextType = {
    user,
    userProfile,
    isLoading,
    businessData,
    currentPage,
    sidebarOpen,
    setSidebarOpen,
    refreshUserData,
    updateBusinessData,
    setCurrentPage,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}

export function useAuth() {
  const { user, userProfile, isLoading, refreshUserData } = useApp()
  return { user, userProfile, isLoading, refreshUserData }
}

export function useBusiness() {
  const { businessData, updateBusinessData, refreshUserData } = useApp()
  return { businessData, updateBusinessData, refreshUserData }
}

export function useNavigation() {
  const { currentPage, setCurrentPage, sidebarOpen, setSidebarOpen } = useApp()
  return { currentPage, setCurrentPage, sidebarOpen, setSidebarOpen }
}
