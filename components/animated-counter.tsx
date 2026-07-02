"use client"

import { useState, useEffect, useRef } from "react"

interface AnimatedCounterProps {
  value: number
  duration?: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
  formatAsUnits?: boolean
}

export function AnimatedCounter({
  value,
  duration = 2000,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
  formatAsUnits = false,
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const countRef = useRef<HTMLSpanElement>(null)
  const frameRef = useRef<number>()
  const startTimeRef = useRef<number>()

  const safeValue = typeof value === "number" && !isNaN(value) ? value : 0

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 },
    )

    if (countRef.current) {
      observer.observe(countRef.current)
    }

    return () => {
      if (countRef.current) {
        observer.unobserve(countRef.current)
      }
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    const startAnimation = (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp
      }

      const elapsed = timestamp - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      const currentCount = Math.floor(easeOutQuart * safeValue)

      setCount(currentCount)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(startAnimation)
      } else {
        setCount(safeValue) // Ensure we end with the exact value
      }
    }

    // Reset for new animation
    startTimeRef.current = undefined
    frameRef.current = requestAnimationFrame(startAnimation)

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [isVisible, safeValue, duration])

  const formatNumber = (num: number | null | undefined) => {
    // Handle null, undefined, or NaN values
    if (num == null || isNaN(num)) {
      return "0"
    }

    // Ensure num is a valid number
    const validNum = Number(num)
    if (isNaN(validNum)) {
      return "0"
    }

    if (formatAsUnits) {
      return validNum.toLocaleString()
    }
    return validNum.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  return (
    <span ref={countRef} className={className}>
      {prefix}
      {formatNumber(count)}
      {suffix}
    </span>
  )
}
