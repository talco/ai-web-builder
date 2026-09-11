"use client";
import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import type { Profile } from '@/lib/supabase'
import { isDemoMode, DEMO_USER } from '@/lib/demo'

// Define minimal types we need
interface User {
  id: string
  email?: string
  user_metadata?: any
}

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const demo = isDemoMode()
  const [user, setUser] = useState<User | null>(demo ? DEMO_USER : null)
  const [profile, setProfile] = useState<Profile | null>(
    demo
      ? {
          id: DEMO_USER.id,
          email: DEMO_USER.email,
          full_name: DEMO_USER.user_metadata.full_name,
          avatar_url: null,
          created_at: '',
          updated_at: '',
        }
      : null
  )
  const [loading, setLoading] = useState(!demo)
  const initializedRef = useRef(false)
  // In demo mode Supabase is never touched, so missing env vars are fine
  const supabase = demo ? null : createClient()

  useEffect(() => {
    if (demo) return
    if (initializedRef.current) {
      console.log('⏭️ [AuthContext] Already initialized, skipping')
      return
    }

    console.log('🔐 [AuthContext] Initializing auth state')
    initializedRef.current = true
    
    // Handle OAuth callback fragments in URL
    const handleAuthCallback = async () => {
      const hash = window.location.hash
      if (hash && hash.includes('access_token')) {
        console.log('🔗 [AuthContext] Found OAuth tokens in URL fragment')
        
        try {
          const { data, error } = await supabase.auth.getSession()
          if (error) throw error
          
          if (data.session) {
            console.log('✅ [AuthContext] Session established from URL fragment')
            // Clear the hash from URL
            window.history.replaceState({}, document.title, window.location.pathname)
            // Don't redirect here - let the normal auth flow handle it
            return true // Indicate successful callback processing
          }
        } catch (error) {
          console.error('❌ [AuthContext] Error processing OAuth callback:', error)
        }
      }
      return false
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        // First check for OAuth callback
        await handleAuthCallback()
        
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('❌ [AuthContext] Error getting session:', error)
          setLoading(false)
          return
        }

        console.log('📱 [AuthContext] Initial session:', session?.user?.email || 'No user')
        setUser(session?.user ?? null)
        
        // Set loading to false IMMEDIATELY
        console.log('✅ [AuthContext] Setting initial loading to false')
        setLoading(false)
        
        // Create a minimal profile from user metadata if session exists
        if (session?.user) {
          console.log('👤 [AuthContext] Creating minimal profile from session')
          setProfile({
            id: session.user.id,
            email: session.user.email || '',
            full_name: session.user.user_metadata?.full_name || null,
            avatar_url: session.user.user_metadata?.avatar_url || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        }
      } catch (error) {
        console.error('❌ [AuthContext] Error in getInitialSession:', error)
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: string, session: any) => {
        console.log('🔄 [AuthContext] Auth state changed:', event, session?.user?.email || 'No user')
        
        setUser(session?.user ?? null)
        
        // Handle profile updates
        if (session?.user) {
          console.log('👤 [AuthContext] Updating profile from auth state change')
          setProfile({
            id: session.user.id,
            email: session.user.email || '',
            full_name: session.user.user_metadata?.full_name || null,
            avatar_url: session.user.user_metadata?.avatar_url || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        } else {
          setProfile(null)
        }
      }
    )

    return () => {
      console.log('🧹 [AuthContext] Cleaning up auth subscription')
      subscription.unsubscribe()
      // DON'T reset initializedRef here - this was causing the infinite loop
    }
  }, []) // Empty dependency array - only run once

  const fetchProfile = async (userId: string) => {
    if (!supabase) return
    try {
      console.log('👤 [AuthContext] Fetching profile for user:', userId)
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile fetch timeout')), 5000)
      );
      
      const fetchPromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

      if (error) {
        // If profile doesn't exist, create one
        if (error.code === 'PGRST116' || error.message === 'Profile fetch timeout') {
          console.log('📝 [AuthContext] Profile not found or timeout, skipping profile creation for now')
          setProfile(null)
        } else {
          console.error('❌ [AuthContext] Error fetching profile:', error)
          setProfile(null)
        }
        return
      }

      console.log('✅ [AuthContext] Profile loaded:', data?.email || 'No email')
      setProfile(data)
    } catch (error) {
      console.error('❌ [AuthContext] Unexpected error fetching profile:', error)
      // Don't let profile errors block authentication
      setProfile(null)
    }
  }

  const createProfile = async (userId: string) => {
    if (!supabase) return
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      const newProfile: Omit<Profile, 'created_at' | 'updated_at'> = {
        id: userId,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || null,
        avatar_url: user.user_metadata?.avatar_url || null,
      }

      const { data, error } = await supabase
        .from('profiles')
        .insert([newProfile])
        .select()
        .single()

      if (error) {
        console.error('❌ [AuthContext] Error creating profile:', error)
        return
      }

      console.log('✅ [AuthContext] Profile created:', data.email)
      setProfile(data)
    } catch (error) {
      console.error('❌ [AuthContext] Unexpected error creating profile:', error)
    }
  }

  const signInWithGoogle = async () => {
    if (!supabase) {
      console.log('🎭 [AuthContext] Demo mode — no sign in needed')
      return
    }
    try {
      console.log('🚀 [AuthContext] Starting Google sign in')
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/login`
        }
      })

      if (error) {
        console.error('❌ [AuthContext] Error signing in with Google:', error)
        throw error
      }
    } catch (error) {
      console.error('❌ [AuthContext] Unexpected error during Google sign in:', error)
      throw error
    }
  }

  const signOut = async () => {
    if (!supabase) {
      console.log('🎭 [AuthContext] Demo mode — nothing to sign out of')
      return
    }
    try {
      console.log('👋 [AuthContext] Signing out')
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('❌ [AuthContext] Error signing out:', error)
        throw error
      }
      
      console.log('✅ [AuthContext] Signed out successfully')
    } catch (error) {
      console.error('❌ [AuthContext] Unexpected error during sign out:', error)
      throw error
    }
  }

  const value = {
    user,
    profile,
    loading,
    signInWithGoogle,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Like useAuth, but usable outside an AuthProvider (e.g. Storybook):
// returns null instead of throwing.
export function useOptionalAuth() {
  return useContext(AuthContext) ?? null
} 