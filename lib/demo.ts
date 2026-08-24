// Demo mode: the app runs with a built-in demo user and no login.
// It is ON by default; set NEXT_PUBLIC_DEMO_MODE=false to require the
// real Google/Supabase sign-in flow.

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE !== 'false'
}

export const DEMO_USER = {
  id: 'demo-user',
  email: 'demo@sitebuilder.local',
  user_metadata: { full_name: 'Demo User' },
}
