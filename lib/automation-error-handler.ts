// Error handling and recovery system for automation rules
import { createClient } from "@/lib/supabase/client"

export interface AutomationError {
  id?: string
  rule_id: string
  source_record_id: string
  error_type: "validation" | "database" | "network" | "business_logic" | "unknown"
  error_message: string
  error_details?: any
  retry_count: number
  max_retries: number
  can_retry: boolean
  created_at: string
  resolved_at?: string
}

export class AutomationErrorHandler {
  private supabase = createClient()

  // Log automation error
  async logError(error: Omit<AutomationError, "id" | "created_at">): Promise<string> {
    const errorRecord = {
      ...error,
      created_at: new Date().toISOString(),
    }

    const { data, error: dbError } = await this.supabase
      .from("automation_errors")
      .insert(errorRecord)
      .select("id")
      .single()

    if (dbError) {
      console.error("[v0] Failed to log automation error:", dbError)
      throw dbError
    }

    return data.id
  }

  // Determine if error is retryable
  static isRetryableError(error: any): boolean {
    if (!error) return false

    const errorMessage = error.message?.toLowerCase() || ""
    const errorCode = error.code

    // Network errors are retryable
    if (errorMessage.includes("network") || errorMessage.includes("timeout")) {
      return true
    }

    // Temporary database issues are retryable
    if (errorCode === "PGRST301" || errorCode === "PGRST116") {
      return true
    }

    // Rate limiting is retryable
    if (errorCode === "429" || errorMessage.includes("rate limit")) {
      return true
    }

    // Validation errors are not retryable
    if (errorMessage.includes("validation") || errorMessage.includes("invalid")) {
      return false
    }

    // Foreign key violations might be retryable if the referenced record is created later
    if (errorMessage.includes("foreign key") || errorMessage.includes("violates")) {
      return true
    }

    // Default to retryable for unknown errors
    return true
  }

  // Categorize error type
  static categorizeError(error: any): AutomationError["error_type"] {
    if (!error) return "unknown"

    const errorMessage = error.message?.toLowerCase() || ""
    const errorCode = error.code

    if (errorMessage.includes("validation") || errorMessage.includes("invalid")) {
      return "validation"
    }

    if (errorMessage.includes("network") || errorMessage.includes("timeout")) {
      return "network"
    }

    if (errorCode?.startsWith("PG") || errorMessage.includes("database")) {
      return "database"
    }

    if (errorMessage.includes("business") || errorMessage.includes("rule")) {
      return "business_logic"
    }

    return "unknown"
  }

  // Get retry delay based on attempt count (exponential backoff)
  static getRetryDelay(retryCount: number): number {
    const baseDelay = 1000 // 1 second
    const maxDelay = 30000 // 30 seconds
    const delay = Math.min(baseDelay * Math.pow(2, retryCount), maxDelay)

    // Add jitter to prevent thundering herd
    const jitter = Math.random() * 0.1 * delay
    return delay + jitter
  }

  // Create comprehensive error context
  static createErrorContext(
    ruleId: string,
    sourceRecordId: string,
    sourceData: any,
    error: any,
    retryCount: number,
  ): Omit<AutomationError, "id" | "created_at"> {
    const errorType = this.categorizeError(error)
    const canRetry = this.isRetryableError(error) && retryCount < 3

    return {
      rule_id: ruleId,
      source_record_id: sourceRecordId,
      error_type: errorType,
      error_message: error.message || "Unknown error occurred",
      error_details: {
        stack: error.stack,
        code: error.code,
        sourceData: sourceData,
        timestamp: new Date().toISOString(),
      },
      retry_count: retryCount,
      max_retries: 3,
      can_retry: canRetry,
    }
  }

  // Resolve error (mark as fixed)
  async resolveError(errorId: string): Promise<void> {
    const { error } = await this.supabase
      .from("automation_errors")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", errorId)

    if (error) {
      console.error("[v0] Failed to resolve automation error:", error)
      throw error
    }
  }

  // Get unresolved errors for monitoring
  async getUnresolvedErrors(limit = 50): Promise<AutomationError[]> {
    const { data, error } = await this.supabase
      .from("automation_errors")
      .select(`
        *,
        automation_rules (rule_name, source_module, target_module)
      `)
      .is("resolved_at", null)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (error) {
      console.error("[v0] Failed to fetch unresolved errors:", error)
      return []
    }

    return data || []
  }

  // Get error statistics
  async getErrorStats(timeframe = "24h"): Promise<{
    total: number
    byType: Record<string, number>
    byRule: Record<string, number>
    resolved: number
    unresolved: number
  }> {
    const timeframeSql =
      timeframe === "24h"
        ? "created_at > NOW() - INTERVAL '24 hours'"
        : timeframe === "7d"
          ? "created_at > NOW() - INTERVAL '7 days'"
          : "created_at > NOW() - INTERVAL '30 days'"

    const { data, error } = await this.supabase
      .from("automation_errors")
      .select(`
        error_type,
        rule_id,
        resolved_at,
        automation_rules (rule_name)
      `)
      .filter(
        "created_at",
        "gte",
        new Date(
          Date.now() -
            (timeframe === "24h"
              ? 24 * 60 * 60 * 1000
              : timeframe === "7d"
                ? 7 * 24 * 60 * 60 * 1000
                : 30 * 24 * 60 * 60 * 1000),
        ).toISOString(),
      )

    if (error) {
      console.error("[v0] Failed to fetch error stats:", error)
      return { total: 0, byType: {}, byRule: {}, resolved: 0, unresolved: 0 }
    }

    const stats = {
      total: data.length,
      byType: {} as Record<string, number>,
      byRule: {} as Record<string, number>,
      resolved: 0,
      unresolved: 0,
    }

    data.forEach((error) => {
      // Count by type
      stats.byType[error.error_type] = (stats.byType[error.error_type] || 0) + 1

      // Count by rule
      const ruleName = error.automation_rules?.rule_name || "Unknown Rule"
      stats.byRule[ruleName] = (stats.byRule[ruleName] || 0) + 1

      // Count resolved/unresolved
      if (error.resolved_at) {
        stats.resolved++
      } else {
        stats.unresolved++
      }
    })

    return stats
  }
}

export const automationErrorHandler = new AutomationErrorHandler()
