"use client"

import { useEffect, useRef } from "react"

interface PerformanceMonitorProps {
  enabled?: boolean
  logInterval?: number
}

export function PerformanceMonitor({
  enabled = process.env.NODE_ENV === "development",
  logInterval = 10000, // 10 seconds
}: PerformanceMonitorProps) {
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (!enabled) return

    const logPerformance = () => {
      if (typeof window !== "undefined" && "performance" in window) {
        const memory = (performance as any).memory
        if (memory) {
          console.log("[v0] Performance Stats:", {
            usedJSHeapSize: `${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`,
            totalJSHeapSize: `${(memory.totalJSHeapSize / 1048576).toFixed(2)} MB`,
            jsHeapSizeLimit: `${(memory.jsHeapSizeLimit / 1048576).toFixed(2)} MB`,
          })
        }

        // Log long tasks
        if ("PerformanceObserver" in window) {
          try {
            const observer = new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (entry.duration > 50) {
                  // Tasks longer than 50ms
                  console.warn("[v0] Long Task Detected:", {
                    name: entry.name,
                    duration: `${entry.duration.toFixed(2)}ms`,
                    startTime: entry.startTime,
                  })
                }
              }
            })
            observer.observe({ entryTypes: ["longtask"] })
          } catch (e) {
            // PerformanceObserver not supported
          }
        }
      }
    }

    // Initial log
    logPerformance()

    // Set up interval
    intervalRef.current = setInterval(logPerformance, logInterval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [enabled, logInterval])

  return null
}
