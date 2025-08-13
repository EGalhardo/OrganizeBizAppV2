"use client"

import Image from "next/image"
import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { useRouter } from "next/navigation"
import { ResizeObserverErrorBoundary } from "@/components/resize-observer-error-boundary"

export default function SplashScreenPage() {
  const [progress, setProgress] = useState(0)
  const router = useRouter()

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
        router.push("/onboarding")
      }
    }, intervalTime)

    return () => clearInterval(interval)
  }, [router])

  return (
    <>
      <ResizeObserverErrorBoundary />
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background p-6">
        <div className="flex flex-col items-center space-y-3 w-full max-w-xs sm:max-w-sm md:max-w-md px-4">
          <Image
            src="/images/OrganizeBiz Logomarca.jpg"
            alt="OrganizeBiz Logo"
            width={200}
            height={200}
            className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 object-contain"
            priority
          />
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground text-center">Carregando...</h1>
          <div className="w-full">
            <Progress value={progress} className="w-full h-2 sm:h-3 md:h-4" />
            <p className="text-center text-xs sm:text-sm text-muted-foreground mt-2">{Math.round(progress)}%</p>
          </div>
        </div>
      </div>
    </>
  )
}
