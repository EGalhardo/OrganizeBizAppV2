"use client"

import { useEffect } from "react"

import { useState } from "react"

import { getSupabaseClient } from "@/lib/supabase/client"

interface DataSyncConfig {
  pages: string[]
  syncInterval?: number
}

class DataSyncManager {
  private supabase = getSupabaseClient()
  private syncIntervals: Map<string, NodeJS.Timeout> = new Map()
  private subscribers: Map<string, Set<() => void>> = new Map()

  subscribeToTable(tableName: string, callback: () => void) {
    if (!this.subscribers.has(tableName)) {
      this.subscribers.set(tableName, new Set())

      // Set up real-time subscription
      this.supabase
        .channel(`${tableName}_changes`)
        .on("postgres_changes", { event: "*", schema: "public", table: tableName }, () => {
          // Notify all subscribers
          this.subscribers.get(tableName)?.forEach((cb) => cb())
        })
        .subscribe()
    }

    this.subscribers.get(tableName)?.add(callback)

    // Return unsubscribe function
    return () => {
      this.subscribers.get(tableName)?.delete(callback)
      if (this.subscribers.get(tableName)?.size === 0) {
        this.supabase.removeChannel(`${tableName}_changes`)
        this.subscribers.delete(tableName)
      }
    }
  }

  syncPageData(fromPage: string, toPages: string[], data: any) {
    const syncEvent = new CustomEvent("page-data-sync", {
      detail: { fromPage, toPages, data },
    })
    window.dispatchEvent(syncEvent)
  }

  onPageDataSync(callback: (event: CustomEvent) => void) {
    window.addEventListener("page-data-sync", callback as EventListener)
    return () => window.removeEventListener("page-data-sync", callback as EventListener)
  }

  async batchUpdate(
    operations: Array<{
      table: string
      operation: "insert" | "update" | "delete"
      data: any
      id?: string
    }>,
  ) {
    const results = await Promise.allSettled(
      operations.map(async (op) => {
        switch (op.operation) {
          case "insert":
            return this.supabase.from(op.table).insert(op.data)
          case "update":
            return this.supabase.from(op.table).update(op.data).eq("id", op.id)
          case "delete":
            return this.supabase.from(op.table).delete().eq("id", op.id)
          default:
            throw new Error(`Unknown operation: ${op.operation}`)
        }
      }),
    )

    return results
  }

  private cache = new Map<string, { data: any; timestamp: number }>()

  setCache(key: string, data: any) {
    this.cache.set(key, { data, timestamp: Date.now() })
  }

  getCache(key: string, maxAge: number = 5 * 60 * 1000) {
    // 5 minutes default
    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > maxAge) {
      this.cache.delete(key)
      return null
    }

    return cached.data
  }

  clearCache(pattern?: string) {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key)
        }
      }
    } else {
      this.cache.clear()
    }
  }
}

export const dataSyncManager = new DataSyncManager()

export function useDataSync(tableName: string) {
  const [lastSync, setLastSync] = useState(Date.now())

  useEffect(() => {
    const unsubscribe = dataSyncManager.subscribeToTable(tableName, () => {
      setLastSync(Date.now())
    })

    return unsubscribe
  }, [tableName])

  return { lastSync }
}
