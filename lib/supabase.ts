import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Singleton client to avoid multiple instances
let supabaseClient: any = null

// For client-side components (browser)
export const createClient = () => {
  if (!supabaseClient) {
    supabaseClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }
  return supabaseClient
}

// Types for authentication
export type Profile = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
} 