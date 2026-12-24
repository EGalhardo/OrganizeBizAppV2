"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { LoadingSpinner } from "./loading-spinner"

export function PageTransitionLoader() {
  const [loading, setLoading] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleStart = () => setLoading(true)
    const handleComplete = () => setLoading(false)

    handleStart()

    // O loader é exibido durante um curto período em cada navegação (antes eram 3 s fixos)
    const timer = setTimeout(() => {
      handleComplete()
    }, 800)

    return () => {
      clearTimeout(timer)
      handleComplete()
    }
  }, [pathname])

  if (!loading) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="flex flex-col items-center space-y-4">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-gray-600 animate-pulse">Carregando...</p>
      </div>
    </div>
  )
}
