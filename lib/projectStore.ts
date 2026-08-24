import { createClient } from '@/lib/supabase'
import { Project } from '@core/siteModel'
import { isDemoMode } from '@/lib/demo'

const LOCAL_KEY = 'aiwb:lastProject'

// Persistence strategy: Supabase `projects` table when available
// (see docs/SUPABASE_SETUP.md for the SQL), localStorage as fallback
// so the app works before the table exists.

export async function loadLastProject(userId: string): Promise<Project | null> {
  try {
    if (isDemoMode()) throw new Error('demo mode')
    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .select('data')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (!error && data?.data) return data.data as Project
  } catch (e) {
    console.warn('[projectStore] Supabase load failed, falling back to localStorage:', e)
  }

  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    return raw ? (JSON.parse(raw) as Project) : null
  } catch {
    return null
  }
}

export async function saveProject(
  userId: string,
  project: Project
): Promise<'supabase' | 'local'> {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(project))
  } catch {
    // storage full/unavailable — Supabase below is still attempted
  }

  if (isDemoMode()) return 'local'

  try {
    const supabase = createClient()
    const { error } = await supabase.from('projects').upsert(
      {
        id: project.id,
        user_id: userId,
        title: project.title,
        data: project,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,id' }
    )
    if (!error) return 'supabase'
    console.warn('[projectStore] Supabase save failed:', error.message)
  } catch (e) {
    console.warn('[projectStore] Supabase save failed:', e)
  }
  return 'local'
}

export async function getAccessToken(): Promise<string | null> {
  if (isDemoMode()) return null
  try {
    const supabase = createClient()
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token ?? null
  } catch {
    return null
  }
}
