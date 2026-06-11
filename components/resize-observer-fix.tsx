"use client"

import { useEffect } from "react"

export function ResizeObserverFix() {
  useEffect(() => {
    // Override ResizeObserver to prevent errors at the source
    if (typeof ResizeObserver !== "undefined") {
      const OriginalResizeObserver = ResizeObserver
      window.ResizeObserver = class extends OriginalResizeObserver {
        constructor(callback: ResizeObserverCallback) {
          const wrappedCallback = (entries: ResizeObserverEntry[], observer: ResizeObserver) => {
            requestAnimationFrame(() => {
              try {
                callback(entries, observer)
              } catch (error) {
                // Silently ignore all ResizeObserver errors
                if (
                  error instanceof Error &&
                  (error.message.includes("ResizeObserver loop") ||
                    error.message.includes("loop completed with undelivered notifications") ||
                    error.message.includes("loop limit exceeded"))
                ) {
                  return
                }
              }
            })
          }
          super(wrappedCallback)
        }
      } as typeof ResizeObserver
    }

    const isResizeObserverError = (error: unknown): boolean => {
      const message = error instanceof Error ? error.message : String(error)
      return (
        message.includes("ResizeObserver loop") ||
        message.includes("loop completed with undelivered notifications") ||
        message.includes("loop limit exceeded")
      )
    }

    const errorHandler = (e: ErrorEvent) => {
      if (isResizeObserverError(e.error || e.message)) {
        e.stopImmediatePropagation()
        e.preventDefault()
        return false
      }
    }

    const rejectionHandler = (e: PromiseRejectionEvent) => {
      if (isResizeObserverError(e.reason)) {
        e.preventDefault()
        e.stopImmediatePropagation()
        return false
      }
    }

    window.addEventListener("error", errorHandler as EventListener, true)
    window.addEventListener("unhandledrejection", rejectionHandler as EventListener, true)

    return () => {
      window.removeEventListener("error", errorHandler as EventListener, true)
      window.removeEventListener("unhandledrejection", rejectionHandler as EventListener, true)
    }
  }, [])

  return null
}
