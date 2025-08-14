import { createClient as createSupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = "https://dbicwafvexznouqgrvrk.supabase.co"
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiaWN3YWZ2ZXh6bm91cWdydnJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5NTI0ODksImV4cCI6MjA3MDUyODQ4OX0.krLx052e_Kl-iDTyK9FdcCgnkFLxfPyHOJQgsmUWBSg"

// Singleton pattern para o cliente Supabase
let supabaseClient: ReturnType<typeof createSupabaseClient> | null = null

export const supabase = (() => {
  if (!supabaseClient) {
    supabaseClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  }
  return supabaseClient
})()

export const createClient = () => supabase

// Cliente para uso no servidor (Server Actions)
export const createServerClient = () => {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
