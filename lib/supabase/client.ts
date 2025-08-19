import { createBrowserClient } from "@supabase/ssr"

// Check if Supabase environment variables are available
export const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0

// Create a singleton instance of the Supabase client for Client Components
let supabaseInstance: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  if (!supabaseInstance && isSupabaseConfigured) {
    try {
      console.log("[v0] Creating Supabase client with URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)
      console.log("[v0] Supabase configured:", isSupabaseConfigured)

      supabaseInstance = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            fetch: async (url, options = {}) => {
              try {
                console.log("[v0] Making request to:", url)
                const response = await fetch(url, {
                  ...options,
                  headers: {
                    ...options.headers,
                    "Content-Type": "application/json",
                  },
                })
                console.log("[v0] Response status:", response.status)
                return response
              } catch (error) {
                console.error("[v0] Fetch error:", error)
                throw error
              }
            },
          },
          global: {
            headers: {
              "X-Client-Info": "supabase-js-web",
            },
          },
        },
      )
    } catch (error) {
      console.warn("[v0] Failed to create Supabase client:", error)
      supabaseInstance = null
    }
  }

  if (!supabaseInstance) {
    console.warn("[v0] Supabase not configured, returning mock client")
    return {
      auth: {
        signInWithPassword: () =>
          Promise.resolve({ data: { user: null }, error: { message: "Supabase not configured" } }),
        signUp: () => Promise.resolve({ data: { user: null }, error: { message: "Supabase not configured" } }),
        signOut: () => Promise.resolve({ error: null }),
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
    } as any
  }

  return supabaseInstance
}

export const supabase = createClient()
export default createClient
