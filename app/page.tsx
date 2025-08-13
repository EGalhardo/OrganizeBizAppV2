"use client"

import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import Image from "next/image"

export default function LoadingPage() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress === 100) {
          clearInterval(timer)
          // Redirect to login after loading completes
          setTimeout(() => {
            window.location.href = "/login"
          }, 500)
          return 100
        }
        const diff = Math.random() * 10
        return Math.min(oldProgress + diff, 100)
      })
    }, 200)

    return () => {
      clearInterval(timer)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-xs sm:max-w-sm md:max-w-md mx-auto">
        <div className="flex flex-col items-center space-y-3">
          {/* Logo */}
          <div className="relative">
            <Image
              src="/images/OrganizeBiz Logomarca.jpg"
              alt="OrganizeBiz Logo"
              width={96}
              height={96}
              className="w-24 sm:w-32 md:w-40 h-auto rounded-xl shadow-lg"
              priority
            />
          </div>

          {/* Title */}
          <div className="text-center">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-1">OrganizeBiz</h1>
            <p className="text-xs sm:text-sm text-gray-600">Carregando sua experiência...</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full space-y-2">
            <Progress value={progress} className="w-full h-2 sm:h-3 md:h-4" />
            <div className="flex justify-between items-center">
              <span className="text-xs sm:text-sm text-gray-500">{Math.round(progress)}%</span>
              <span className="text-xs text-gray-400">Preparando...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
