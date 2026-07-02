import { createClient } from "./client"
import type { SupabaseClient } from "@supabase/supabase-js"

let supabaseInstance: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    console.log("[v0] Creating Supabase singleton client")
    supabaseInstance = createClient()
  }
  return supabaseInstance
}

export function resetSupabaseClient(): void {
  supabaseInstance = null
}
