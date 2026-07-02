"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { getSupabaseClient } from "@/lib/supabase/singleton"

interface QueryOptions {
  enabled?: boolean
  refetchOnMount?: boolean
  cacheTime?: number
}

interface QueryState<T> {
  data: T[] | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

// Simple cache implementation
const queryCache = new Map<string, { data: any; timestamp: number }>()

export function useSupabaseQuery<T = any>(
  table: string,
  queryBuilder?: (query: any) => any,
  options: QueryOptions = {},
): QueryState<T> {
  const {
    enabled = true,
    refetchOnMount = true,
    cacheTime = 5 * 60 * 1000, // 5 minutes
  } = options

  const [state, setState] = useState<Omit<QueryState<T>, "refetch">>({
    data: null,
    loading: false,
    error: null,
  })

  const mountedRef = useRef(true)
  const supabase = getSupabaseClient()

  // Generate cache key
  const cacheKey = `${table}_${queryBuilder?.toString() || "all"}`

  const fetchData = useCallback(async () => {
    if (!enabled || !mountedRef.current) return

    // Check cache first
    const cached = queryCache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < cacheTime) {
      setState({ data: cached.data, loading: false, error: null })
      return
    }

    setState((prev) => ({ ...prev, loading: true, error: null }))

    try {
      let query = supabase.from(table).select("*")

      if (queryBuilder) {
        query = queryBuilder(query)
      }

      const { data, error } = await query

      if (!mountedRef.current) return

      if (error) {
        setState({ data: null, loading: false, error: error.message })
        return
      }

      // Cache the result
      queryCache.set(cacheKey, { data, timestamp: Date.now() })
      setState({ data, loading: false, error: null })
    } catch (error) {
      if (!mountedRef.current) return

      const errorMessage = error instanceof Error ? error.message : "Erro ao carregar dados"
      setState({ data: null, loading: false, error: errorMessage })
    }
  }, [table, queryBuilder, enabled, cacheKey, cacheTime, supabase])

  useEffect(() => {
    if (refetchOnMount) {
      fetchData()
    }
  }, [fetchData, refetchOnMount])

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  return {
    ...state,
    refetch: fetchData,
  }
}

// Clear cache utility
export function clearQueryCache(pattern?: string) {
  if (pattern) {
    for (const key of queryCache.keys()) {
      if (key.includes(pattern)) {
        queryCache.delete(key)
      }
    }
  } else {
    queryCache.clear()
  }
}
