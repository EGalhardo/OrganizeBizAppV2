"use client"

import { useState, useCallback, useRef, useEffect } from "react"

interface AsyncOperationState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseAsyncOperationOptions {
  onSuccess?: (data: any) => void
  onError?: (error: string) => void
}

export function useAsyncOperation<T = any>(options: UseAsyncOperationOptions = {}) {
  const [state, setState] = useState<AsyncOperationState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(
    async (asyncFn: () => Promise<T>) => {
      if (!mountedRef.current) return

      setState((prev) => ({ ...prev, loading: true, error: null }))

      try {
        const result = await asyncFn()

        if (!mountedRef.current) return

        setState({ data: result, loading: false, error: null })
        options.onSuccess?.(result)
        return result
      } catch (error) {
        if (!mountedRef.current) return

        const errorMessage = error instanceof Error ? error.message : "Erro desconhecido"
        setState((prev) => ({ ...prev, loading: false, error: errorMessage }))
        options.onError?.(errorMessage)
        throw error
      }
    },
    [options.onSuccess, options.onError],
  )

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null })
  }, [])

  return {
    ...state,
    execute,
    reset,
  }
}
