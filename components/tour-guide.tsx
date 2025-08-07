"use client"

import { useState, useEffect, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

interface TourStep {
  id: string
  title: string
  description: string
  targetSelector: string // CSS selector for the element to highlight
  placement: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

interface TourGuideProps {
  steps: TourStep[]
  onTourComplete?: () => void
  onTourSkip?: () => void
  initialStep?: number
}

export function TourGuide({ steps, onTourComplete, onTourSkip, initialStep = 0 }: TourGuideProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(initialStep)
  const [isVisible, setIsVisible] = useState(true)
  const tourCardRef = useRef<HTMLDivElement>(null)

  const currentStep = steps[currentStepIndex]

  useEffect(() => {
    if (!currentStep || !isVisible) return

    const targetElement = document.querySelector(currentStep.targetSelector)
    const tourCardElement = tourCardRef.current

    if (targetElement && tourCardElement) {
      const targetRect = targetElement.getBoundingClientRect()
      const cardRect = tourCardElement.getBoundingClientRect()

      let top = 0
      let left = 0

      // Reset position to allow recalculation
      tourCardElement.style.position = 'absolute'
      tourCardElement.style.top = '0px'
      tourCardElement.style.left = '0px'
      tourCardElement.style.transform = 'none' // Clear any previous transforms

      switch (currentStep.placement) {
        case 'top':
          top = targetRect.top - cardRect.height - 10
          left = targetRect.left + (targetRect.width / 2) - (cardRect.width / 2)
          break
        case 'bottom':
          top = targetRect.bottom + 10
          left = targetRect.left + (targetRect.width / 2) - (cardRect.width / 2)
          break
        case 'left':
          top = targetRect.top + (targetRect.height / 2) - (cardRect.height / 2)
          left = targetRect.left - cardRect.width - 10
          break
        case 'right':
          top = targetRect.top + (targetRect.height / 2) - (cardRect.height / 2)
          left = targetRect.right + 10
          break
        case 'center':
          top = window.innerHeight / 2 - cardRect.height / 2
          left = window.innerWidth / 2 - cardRect.width / 2
          break
      }

      // Ensure the card stays within viewport
      top = Math.max(10, Math.min(top, window.innerHeight - cardRect.height - 10))
      left = Math.max(10, Math.min(left, window.innerWidth - cardRect.width - 10))

      tourCardElement.style.top = `${top + window.scrollY}px`
      tourCardElement.style.left = `${left + window.scrollX}px`
      tourCardElement.style.zIndex = '9999' // Ensure it's on top
    }
  }, [currentStep, isVisible])

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1)
    } else {
      setIsVisible(false)
      onTourComplete?.()
    }
  }

  const handleSkip = () => {
    setIsVisible(false)
    onTourSkip?.()
  }

  if (!isVisible || !currentStep) {
    return null
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={tourCardRef}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className="fixed p-4 z-[9999]" // Base styling for positioning
        >
          <Card className="w-[300px] shadow-lg border-2 border-blue-500 dark:border-blue-400">
            <CardHeader className="relative pb-2">
              <CardTitle className="text-lg">{currentStep.title}</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={handleSkip}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Pular Tour</span>
              </Button>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {currentStep.description}
            </CardContent>
            <CardFooter className="flex justify-between items-center pt-2">
              <span className="text-xs text-muted-foreground">
                Passo {currentStepIndex + 1} de {steps.length}
              </span>
              <Button size="sm" onClick={handleNext}>
                {currentStepIndex === steps.length - 1 ? "Concluir" : "Próximo"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
