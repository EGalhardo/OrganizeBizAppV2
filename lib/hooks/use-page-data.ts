"use client"

import { useState, useEffect, useCallback } from "react"
import { getSupabaseClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/contexts/app-context"

interface PageDataConfig {
  table: string
  filters?: Record<string, any>
  select?: string
  orderBy?: { column: string; ascending?: boolean }
}

export function usePageData<T = any>(config: PageDataConfig) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const supabase = getSupabaseClient()

  const fetchData = useCallback(async () => {
    if (!user) {
      setData([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from(config.table)
        .select(config.select || "*")
        .eq("user_id", user.id)

      if (config.filters) {
        Object.entries(config.filters).forEach(([key, value]) => {
          query = query.eq(key, value)
        })
      }

      if (config.orderBy) {
        query = query.order(config.orderBy.column, {
          ascending: config.orderBy.ascending ?? false,
        })
      }

      const { data: result, error: queryError } = await query

      if (queryError) {
        throw queryError
      }

      setData(result || [])
    } catch (err) {
      console.error("Error fetching page data:", err)
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }, [user, config.table, config.select, config.filters, config.orderBy])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refetch = useCallback(() => {
    fetchData()
  }, [fetchData])

  const addItem = useCallback(
    async (item: Omit<T, "id" | "created_at" | "user_id">) => {
      if (!user) return null

      try {
        const { data: result, error } = await supabase
          .from(config.table)
          .insert({ ...item, user_id: user.id })
          .select()
          .single()

        if (error) throw error

        setData((prev) => [result, ...prev])
        return result
      } catch (err) {
        console.error("Error adding item:", err)
        setError(err instanceof Error ? err.message : "Unknown error")
        return null
      }
    },
    [user, config.table],
  )

  const updateItem = useCallback(
    async (id: string, updates: Partial<T>) => {
      try {
        const { data: result, error } = await supabase
          .from(config.table)
          .update(updates)
          .eq("id", id)
          .eq("user_id", user?.id)
          .select()
          .single()

        if (error) throw error

        setData((prev) => prev.map((item) => ((item as any).id === id ? result : item)))
        return result
      } catch (err) {
        console.error("Error updating item:", err)
        setError(err instanceof Error ? err.message : "Unknown error")
        return null
      }
    },
    [user, config.table],
  )

  const deleteItem = useCallback(
    async (id: string) => {
      try {
        const { error } = await supabase.from(config.table).delete().eq("id", id).eq("user_id", user?.id)

        if (error) throw error

        setData((prev) => prev.filter((item) => (item as any).id !== id))
        return true
      } catch (err) {
        console.error("Error deleting item:", err)
        setError(err instanceof Error ? err.message : "Unknown error")
        return false
      }
    },
    [user, config.table],
  )

  return {
    data,
    loading,
    error,
    refetch,
    addItem,
    updateItem,
    deleteItem,
  }
}
