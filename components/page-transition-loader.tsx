"use client"

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { LoadingSpinner } from './loading-spinner'

export function PageTransitionLoader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const handleStart = () => setLoading(true)
    const handleComplete = () => setLoading(false)

    // Simulate route change start/complete for demonstration
    // In a real app, you'd integrate with Next.js router events
    // For example: router.events.on('routeChangeStart', handleStart)
    // router.events.on('routeChangeComplete', handleComplete)
    // router.events.on('routeChangeError', handleComplete)

    // For now, we'll just toggle loading state based on pathname/searchParams change
    setLoading(true)
    const timer = setTimeout(() => {
      setLoading(false)
    }, 300); // Simulate a 300ms loading time

    return () => clearTimeout(timer)
  }, [pathname, searchParams])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
        >
          <LoadingSpinner size={48} className="text-primary" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
