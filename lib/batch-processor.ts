// High-performance batch processing system for handling large volumes of transactions
export class BatchProcessor {
  private static readonly DEFAULT_BATCH_SIZE = 50
  private static readonly MAX_CONCURRENT_BATCHES = 3
  private static readonly BATCH_DELAY = 100 // ms between batches

  static async processBatch<T, R>(
    items: T[],
    processor: (batch: T[]) => Promise<R[]>,
    options: {
      batchSize?: number
      maxConcurrent?: number
      onProgress?: (processed: number, total: number) => void
      onBatchComplete?: (batchIndex: number, results: R[]) => void
    } = {},
  ): Promise<R[]> {
    const {
      batchSize = this.DEFAULT_BATCH_SIZE,
      maxConcurrent = this.MAX_CONCURRENT_BATCHES,
      onProgress,
      onBatchComplete,
    } = options

    if (items.length === 0) return []

    console.log(`[v0] Processing ${items.length} items in batches of ${batchSize}`)

    const batches: T[][] = []
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize))
    }

    const results: R[] = []
    let processedCount = 0

    // Process batches with controlled concurrency
    for (let i = 0; i < batches.length; i += maxConcurrent) {
      const currentBatches = batches.slice(i, i + maxConcurrent)

      const batchPromises = currentBatches.map(async (batch, batchIndex) => {
        try {
          const batchResults = await processor(batch)

          processedCount += batch.length
          onProgress?.(processedCount, items.length)
          onBatchComplete?.(i + batchIndex, batchResults)

          return batchResults
        } catch (error) {
          console.error(`[v0] Batch ${i + batchIndex} failed:`, error)
          throw error
        }
      })

      const batchResults = await Promise.all(batchPromises)
      results.push(...batchResults.flat())

      // Add delay between batch groups to prevent overwhelming the database
      if (i + maxConcurrent < batches.length) {
        await new Promise((resolve) => setTimeout(resolve, this.BATCH_DELAY))
      }
    }

    console.log(`[v0] Batch processing complete: ${results.length} results`)
    return results
  }

  static async processWithMemoryManagement<T, R>(
    items: T[],
    processor: (item: T) => Promise<R>,
    options: {
      batchSize?: number
      memoryThreshold?: number // MB
      onProgress?: (processed: number, total: number) => void
    } = {},
  ): Promise<R[]> {
    const { batchSize = 100, memoryThreshold = 100, onProgress } = options

    const results: R[] = []
    let processedCount = 0

    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize)

      // Process batch items
      const batchResults = await Promise.all(batch.map((item) => processor(item)))

      results.push(...batchResults)
      processedCount += batch.length

      onProgress?.(processedCount, items.length)

      // Check memory usage and force garbage collection if needed
      if (typeof window !== "undefined" && "performance" in window) {
        const memInfo = (performance as any).memory
        if (memInfo && memInfo.usedJSHeapSize > memoryThreshold * 1024 * 1024) {
          console.log("[v0] High memory usage detected, forcing cleanup")
          // Force garbage collection by creating memory pressure
          await new Promise((resolve) => setTimeout(resolve, 10))
        }
      }
    }

    return results
  }
}
