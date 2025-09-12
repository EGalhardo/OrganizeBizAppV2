// Enhanced timeout handling system for better error detection and user feedback
export class TimeoutHandler {
  private static readonly DEFAULT_TIMEOUT = 10000 // 10 seconds
  private static readonly RETRY_DELAYS = [1000, 2000, 4000] // Exponential backoff

  static async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number = this.DEFAULT_TIMEOUT,
    operation = "Operation",
  ): Promise<T> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const result = await Promise.race([
        promise,
        new Promise<never>((_, reject) => {
          controller.signal.addEventListener("abort", () => {
            reject(new Error(`${operation} timeout after ${timeoutMs}ms - please check your connection`))
          })
        }),
      ])

      clearTimeout(timeoutId)
      return result
    } catch (error) {
      clearTimeout(timeoutId)

      if (error.name === "AbortError" || error.message.includes("timeout")) {
        throw new Error(`${operation} timeout - please check your connection and try again`)
      }

      throw error
    }
  }

  static async withRetry<T>(operation: () => Promise<T>, operationName = "Operation", maxRetries = 3): Promise<T> {
    let lastError: Error

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt === 0) {
          return await this.withTimeout(operation(), this.DEFAULT_TIMEOUT, operationName)
        } else {
          // Add delay before retry
          await new Promise((resolve) => setTimeout(resolve, this.RETRY_DELAYS[attempt - 1] || 4000))
          return await this.withTimeout(operation(), this.DEFAULT_TIMEOUT * (attempt + 1), operationName)
        }
      } catch (error) {
        lastError = error as Error
        console.log(`[v0] ${operationName} attempt ${attempt + 1} failed:`, error.message)

        // Don't retry on validation errors
        if (error.message.includes("validation") || error.message.includes("invalid")) {
          throw error
        }
      }
    }

    throw new Error(`${operationName} failed after ${maxRetries + 1} attempts: ${lastError.message}`)
  }

  static getTimeoutMessage(operation: string, timeoutMs: number): string {
    return `${operation} is taking longer than expected (${timeoutMs / 1000}s). Please check your internet connection and try again.`
  }
}
