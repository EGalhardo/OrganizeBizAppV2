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
      supabaseInstance = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          auth: {
            persistSession: false, // Disable session persistence to avoid auth refresh errors
            autoRefreshToken: false, // Disable automatic token refresh
            detectSessionInUrl: false, // Disable URL session detection
          },
          global: {
            fetch: (url, options = {}) => {
              return fetch(url, options).catch((error) => {
                console.warn("[v0] Supabase fetch error (handled):", error.message)
                // Return a mock response to prevent errors from propagating
                return new Response(JSON.stringify({ error: "Network unavailable" }), {
                  status: 503,
                  headers: { "Content-Type": "application/json" },
                })
              })
            },
          },
        },
      )
    } catch (error) {
      console.warn("[v0] Failed to create Supabase client:", error)
      supabaseInstance = null
    }
  }
  return supabaseInstance
}

export const supabase = createClient()
export default createClient
