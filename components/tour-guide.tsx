"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TourStep {
  target: string
  title: string
  content: string
  position: "top" | "bottom" | "left" | "right" | "center"
}

interface TourGuideProps {
  steps: TourStep[]
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
}

export function TourGuide({ steps, isOpen, onClose, onComplete }: TourGuideProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const [highlightStyle, setHighlightStyle] = useState({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    borderRadius: 0,
  })
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) {
      setCurrentStepIndex(0)
      return
    }

    const updatePosition = () => {
      if (currentStepIndex < steps.length) {
        const currentStep = steps[currentStepIndex]
        const targetElement = document.querySelector(currentStep.target)

        if (targetElement) {
          const rect = targetElement.getBoundingClientRect()
          const tooltipRect = tooltipRef.current?.getBoundingClientRect()

          let top = 0
          let left = 0
          const borderRadius = 0

          // Set highlight style
          setHighlightStyle({
            width: rect.width,
            height: rect.height,
            top: rect.top + window.scrollY,
            left: rect.left + window.scrollX,
            borderRadius: Number.parseFloat(getComputedStyle(targetElement).borderRadius || "0"),
          })

          // Calculate tooltip position
          if (tooltipRect) {
            switch (currentStep.position) {
              case "top":
                top = rect.top - tooltipRect.height - 10
                left = rect.left + rect.width / 2 - tooltipRect.width / 2
                break
              case "bottom":
                top = rect.bottom + 10
                left = rect.left + rect.width / 2 - tooltipRect.width / 2
                break
              case "left":
                top = rect.top + rect.height / 2 - tooltipRect.height / 2
                left = rect.left - tooltipRect.width - 10
                break
              case "right":
                top = rect.top + rect.height / 2 - tooltipRect.height / 2
                left = rect.right + 10
                break
              case "center":
                top = rect.top + rect.height / 2 - tooltipRect.height / 2
                left = rect.left + rect.width / 2 - tooltipRect.width / 2
                break
            }

            // Ensure tooltip stays within viewport
            top = Math.max(10, Math.min(top, window.innerHeight - tooltipRect.height - 10))
            left = Math.max(10, Math.min(left, window.innerWidth - tooltipRect.width - 10))
          }

          setTooltipPosition({ top, left })
        }
      }
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition)

    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition)
    }
  }, [isOpen, currentStepIndex, steps])

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1)
    } else {
      onComplete()
    }
  }

  const handleSkip = () => {
    onComplete()
  }

  if (!isOpen || currentStepIndex >= steps.length) {
    return null
  }

  const currentStep = steps[currentStepIndex]

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

      {/* Highlight */}
      <div
        className="absolute z-[10000] border-2 border-blue-400 dark:border-blue-600 shadow-lg transition-all duration-300 ease-out pointer-events-none"
        style={{
          width: highlightStyle.width,
          height: highlightStyle.height,
          top: highlightStyle.top,
          left: highlightStyle.left,
          borderRadius: highlightStyle.borderRadius,
        }}
      />

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className={cn(
          "absolute z-[10001] bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 p-4 rounded-lg shadow-xl max-w-xs pointer-events-auto",
          "flex flex-col gap-3",
        )}
        style={{ top: tooltipPosition.top, left: tooltipPosition.left }}
      >
        <h3 className="font-bold text-lg text-blue-600 dark:text-blue-400">{currentStep.title}</h3>
        <p className="text-sm text-gray-700 dark:text-gray-300">{currentStep.content}</p>
        <div className="flex justify-between items-center mt-2">
          <Button variant="ghost" onClick={handleSkip} className="text-sm text-gray-600 dark:text-gray-400">
            Pular Tour
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {currentStepIndex + 1} / {steps.length}
            </span>
            <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700 text-white">
              {currentStepIndex === steps.length - 1 ? "Finalizar" : "Próximo"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
