import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {
            // O método `cookies().set()` só pode ser chamado de um Server Component ou Server Action.
            // Este erro pode ser ignorado se você estiver a processar um formulário num componente cliente
            // que tem uma server action
            console.warn('Could not set cookie from server component:', error)
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch (error) {
            // O método `cookies().set()` só pode ser chamado de um Server Component ou Server Action.
            // Este erro pode ser ignorado se você estiver a processar um formulário num componente cliente
            // que tem uma server action
            console.warn('Could not remove cookie from server component:', error)
          }
        },
      },
    }
  )
}
