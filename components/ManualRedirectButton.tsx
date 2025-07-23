"use client";
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

export function ManualRedirectButton() {
  const { user, loading } = useAuth()
  const router = useRouter()

  const handleRedirect = () => {
    console.log('🚀 [ManualRedirect] Manually redirecting to editor')
    console.log('   - User:', user?.email || 'None')
    console.log('   - Loading:', loading)
    router.push('/editor')
  }

  if (!user) {
    return null
  }

  return (
    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
      <p className="text-green-800 text-sm mb-2">
        ✅ Authenticated as: <strong>{user.email}</strong>
      </p>
      <p className="text-green-600 text-xs mb-3">
        Loading: {loading ? 'true' : 'false'}
      </p>
      <button
        onClick={handleRedirect}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
      >
        🚀 Go to Editor
      </button>
    </div>
  )
} 