import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  console.log('🔐 [Auth Callback] Processing OAuth callback')
  console.log('   - Code present:', !!code)
  console.log('   - Next URL:', next)

  if (code) {
    const supabase = createClient()
    
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('❌ [Auth Callback] Error exchanging code for session:', error)
        return NextResponse.redirect(`${origin}/auth/auth-code-error`)
      }

      console.log('✅ [Auth Callback] Successfully authenticated user:', data.user?.email)
      
      // Redirect to the editor after successful authentication
      return NextResponse.redirect(`${origin}/editor`)
    } catch (error) {
      console.error('❌ [Auth Callback] Unexpected error:', error)
      return NextResponse.redirect(`${origin}/auth/auth-code-error`)
    }
  }

  console.log('⚠️ [Auth Callback] No code parameter found, redirecting to home')
  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/`)
} 