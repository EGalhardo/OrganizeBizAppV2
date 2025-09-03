"use client"
import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function SplashScreenPage() {
  const [progress, setProgress] = useState(0)
  const router = useRouter()

  useEffect(() => {
    const duration = 3000 // 3 seconds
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
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background p-4 z-50">
      <div className="flex flex-col items-center space-y-4 w-full max-w-sm sm:max-w-md md:max-w-lg px-4 sm:px-6 lg:px-8">
        <div className="w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 flex items-center justify-center">
          <Image
            src="/images/logomarca.jpg"
            alt="OrganizeBiz Logo"
            width={256}
            height={256}
            className="w-full h-full object-contain rounded-lg"
            priority
          />
        </div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground text-center">OrganizeBiz</h1>
        <p className="text-sm text-muted-foreground text-center">Carregando aplicação...</p>
        <div className="w-full">
          <Progress value={progress} className="w-full h-3 sm:h-4 md:h-5" />
          <p className="text-center text-sm text-muted-foreground mt-2">{Math.round(progress)}%</p>
        </div>
      </div>
    </div>
  )
}
