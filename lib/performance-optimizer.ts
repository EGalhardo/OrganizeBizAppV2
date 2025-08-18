export class PerformanceOptimizer {
  private static cache = new Map<string, { data: any; timestamp: number }>()
  private static readonly CACHE_DURATIONS = {
    "auth-session": 10 * 60 * 1000, // 10 minutes for auth
    "consolidated-data": 5 * 60 * 1000, // 5 minutes for consolidated data
    "kpis-data": 3 * 60 * 1000, // 3 minutes for KPIs
    "caixa-data": 2 * 60 * 1000, // 2 minutes for caixa data
    default: 2 * 60 * 1000, // 2 minutes default
  }
  private static pendingRequests = new Map<string, Promise<any>>()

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
    const promise = fetcher()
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

  static cleanupExpiredCache() {
    const now = Date.now()
    const keysToDelete: string[] = []

    for (const [key, value] of this.cache.entries()) {
      const cacheDuration = this.getCacheDuration(key)
      if (now - value.timestamp > cacheDuration) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key))
    console.log(`[v0] Cleaned up ${keysToDelete.length} expired cache entries`)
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
}

if (typeof window !== "undefined") {
  setInterval(
    () => {
      PerformanceOptimizer.cleanupExpiredCache()
    },
    5 * 60 * 1000,
  )
}
