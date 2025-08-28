"use client"

import Image from "next/image"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ResizeObserverErrorBoundary } from "@/components/resize-observer-error-boundary"
import { PublicRoute } from "@/components/auth-guard"
import { useAuth } from "@/hooks/use-auth"

function SplashScreenContent() {
  const [progress, setProgress] = useState(0)
  const [splashComplete, setSplashComplete] = useState(false)
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    const duration = 5000 // 5 seconds
    const intervalTime = 50 // Update every 50ms
    const totalSteps = duration / intervalTime
    let currentStep = 0

    const interval = setInterval(() => {
      currentStep += 1
      const newProgress = (currentStep / totalSteps) * 100
      setProgress(Math.min(newProgress, 100))

      if (currentStep >= totalSteps) {
        clearInterval(interval)
        setSplashComplete(true)
      }
    }, intervalTime)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (splashComplete && !isLoading) {
      console.log("[v0] Splash complete and auth loaded, redirecting...")
      if (isAuthenticated) {
        console.log("[v0] User authenticated, redirecting to dashboard")
        router.push("/inicio")
      } else {
        console.log("[v0] User not authenticated, redirecting to onboarding")
        router.push("/onboarding")
      }
    }
  }, [splashComplete, isLoading, isAuthenticated, router])

  return (
    <>
      <ResizeObserverErrorBoundary />
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background p-4 z-50">
        <div className="flex flex-col items-center space-y-4 w-full max-w-sm sm:max-w-md md:max-w-lg px-4 sm:px-6 lg:px-8">
          <Image
            src="/images/logomarca.jpg"
            alt="OrganizeBiz Logo"
            width={300}
            height={300}
            className="w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 object-contain"
            priority
          />
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground text-center">Carregando...</h1>
          <div className="w-full">
            <div className="w-full h-3 sm:h-4 md:h-5 bg-[#E5E7EB] rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">{Math.round(progress)}%</p>
          </div>
        </div>
      </div>
    </>
  )
}

export default function SplashScreenPage() {
  return (
    <PublicRoute>
      <SplashScreenContent />
    </PublicRoute>
  )
}
