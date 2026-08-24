import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { isDemoMode, DEMO_USER } from '@/lib/demo'

// Verifies the Supabase access token sent by the client in the
// Authorization header and returns the authenticated user, or null.
// In demo mode every request runs as the built-in demo user.
export async function getUserFromRequest(req: Request) {
  if (isDemoMode()) return DEMO_USER

  const authHeader = req.headers.get('authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) return null

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null

  const supabase = createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return null
  return data.user
}
