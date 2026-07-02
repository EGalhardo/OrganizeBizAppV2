export class PerformanceOptimizer {
  private static cache = new Map<string, { data: any; timestamp: number }>()
  private static readonly CACHE_DURATIONS = {
    "auth-session": 30 * 60 * 1000, // 30 minutes for auth (increased)
    "consolidated-data": 20 * 60 * 1000, // 20 minutes for consolidated data (increased)
    "kpis-data": 15 * 60 * 1000, // 15 minutes for KPIs (increased)
    "caixa-data": 10 * 60 * 1000, // 10 minutes for caixa data (increased)
    default: 10 * 60 * 1000, // 10 minutes default (increased)
  }
  private static pendingRequests = new Map<string, Promise<any>>()
  private static singletonInstances = new Map<string, any>()
  private static cleanupIntervals: NodeJS.Timeout[] = []
  private static lastCleanupTime = 0

  static getSingleton<T>(key: string, factory: () => T): T {
    if (!this.singletonInstances.has(key)) {
      this.singletonInstances.set(key, factory())
    }
    return this.singletonInstances.get(key)!
  }

  static async getCachedData<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key)
    const now = Date.now()

    const cacheDuration = this.getCacheDuration(key)

    if (cached && now - cached.timestamp < cacheDuration) {
      console.log(`[v0] Using cached data for ${key}`)
      return cached.data
    }

    if (this.pendingRequests.has(key)) {
      console.log(`[v0] Deduplicating request for ${key}`)
      return this.pendingRequests.get(key)!
    }

    console.log(`[v0] Fetching fresh data for ${key}`)

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Request timeout for ${key}`)), 8000),
    )

    const promise = Promise.race([fetcher(), timeoutPromise])
    this.pendingRequests.set(key, promise)

    try {
      const data = await promise
      this.cache.set(key, { data, timestamp: now })
      return data
    } finally {
      this.pendingRequests.delete(key)
    }
  }

  private static getCacheDuration(key: string): number {
    for (const [pattern, duration] of Object.entries(this.CACHE_DURATIONS)) {
      if (pattern === "default") continue
      if (key.includes(pattern)) {
        return duration
      }
    }
    return this.CACHE_DURATIONS.default
  }

  static getImmediateCache<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached) {
      return cached.data
    }
    return null
  }

  static clearCache(key?: string) {
    if (key) {
      this.cache.delete(key)
      this.pendingRequests.delete(key)
    } else {
      this.cache.clear()
      this.pendingRequests.clear()
    }
  }

  static clearCacheByPattern(pattern: string) {
    const keysToDelete: string[] = []
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        keysToDelete.push(key)
      }
    }
    keysToDelete.forEach((key) => {
      this.cache.delete(key)
      this.pendingRequests.delete(key)
    })
  }

  static getCacheStats() {
    return {
      cacheSize: this.cache.size,
      pendingRequests: this.pendingRequests.size,
      cacheKeys: Array.from(this.cache.keys()),
    }
  }

  static debouncedCleanup = this.debounce(() => {
    const now = Date.now()
    // Prevent cleanup if it was done recently (within 30 seconds)
    if (now - this.lastCleanupTime < 30000) {
      return
    }

    const keysToDelete: string[] = []

    for (const [key, value] of this.cache.entries()) {
      const cacheDuration = this.getCacheDuration(key)
      if (now - value.timestamp > cacheDuration) {
        keysToDelete.push(key)
      }
    }

    if (keysToDelete.length > 0) {
      keysToDelete.forEach((key) => this.cache.delete(key))
      console.log(`[v0] Cleaned up ${keysToDelete.length} expired cache entries`)
      this.lastCleanupTime = now
    }
  }, 5000) // 5 second debounce

  static cleanupExpiredCache() {
    this.debouncedCleanup()
  }

  static aggressiveCleanup() {
    const now = Date.now()
    const keysToDelete: string[] = []

    for (const [key, value] of this.cache.entries()) {
      const cacheDuration = this.getCacheDuration(key)
      // Clean up cache entries that are 30% expired (more aggressive)
      if (now - value.timestamp > cacheDuration * 0.3) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key))

    // Clear pending requests that might be stuck
    this.pendingRequests.clear()

    // Clear singleton instances to free memory
    this.singletonInstances.clear()

    console.log(`[v0] Aggressive cleanup: removed ${keysToDelete.length} cache entries`)
  }

  static async processBatch<T, R>(items: T[], processor: (item: T) => Promise<R>, batchSize = 10): Promise<R[]> {
    const results: R[] = []

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize)
      const batchResults = await Promise.all(batch.map(processor))
      results.push(...batchResults)

      // Small delay between batches to prevent blocking
      if (i + batchSize < items.length) {
        await new Promise((resolve) => setTimeout(resolve, 10))
      }
    }

    return results
  }

  static cleanup() {
    this.cleanupIntervals.forEach((interval) => clearInterval(interval))
    this.cleanupIntervals = []
    this.cache.clear()
    this.pendingRequests.clear()
    this.singletonInstances.clear()
  }

  static throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
    let inThrottle: boolean
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args)
        inThrottle = true
        setTimeout(() => (inThrottle = false), limit)
      }
    }
  }

  static debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout
    return (...args: Parameters<T>) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => func(...args), wait)
    }
  }

  static getMemoryUsage() {
    if (typeof window !== "undefined" && (performance as any).memory) {
      return {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
      }
    }
    return null
  }
}

if (typeof window !== "undefined") {
  const cleanupInterval = setInterval(
    () => {
      PerformanceOptimizer.cleanupExpiredCache()
    },
    5 * 60 * 1000, // Every 5 minutes (less frequent to reduce overhead)
  )
  PerformanceOptimizer.cleanupIntervals.push(cleanupInterval)

  const memoryCheckInterval = setInterval(
    () => {
      const memory = PerformanceOptimizer.getMemoryUsage()
      if (memory && memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.8) {
        // Higher threshold to prevent excessive cleanup
        console.log("[v0] High memory usage detected, performing aggressive cleanup")
        PerformanceOptimizer.aggressiveCleanup()
      }
    },
    60 * 1000, // Check every 60 seconds (less frequent)
  )
  PerformanceOptimizer.cleanupIntervals.push(memoryCheckInterval)

  window.addEventListener("beforeunload", () => {
    PerformanceOptimizer.cleanup()
  })
}
