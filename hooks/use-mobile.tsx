'use client'

import { useEffect, useState } from "react"

/**
 * Custom hook to detect if the current viewport width is considered mobile.
 * @param breakpoint The maximum width for a mobile device (default is 768px).
 * @returns A boolean indicating if the device is mobile.
 */
export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < breakpoint)
    }

    // Set initial state
    checkIsMobile()

    // Add event listener for window resize
    window.addEventListener("resize", checkIsMobile)

    // Clean up event listener on component unmount
    return () => {
      window.removeEventListener("resize", checkIsMobile)
    }
  }, [breakpoint]) // Re-run effect if breakpoint changes

  return isMobile
}
