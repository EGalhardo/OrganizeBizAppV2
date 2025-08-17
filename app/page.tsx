"use client"

import type React from "react"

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
            <Progress
              value={progress}
              className="w-full h-3 sm:h-4 md:h-5"
              style={
                {
                  "--progress-background": "#F0F5FA",
                  "--progress-foreground": "#1A64EF",
                } as React.CSSProperties
              }
            />
            <p className="text-center text-sm text-muted-foreground mt-2">{Math.round(progress)}%</p>
          </div>
        </div>
      </div>
    </>
  )
}
