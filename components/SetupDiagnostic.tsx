"use client";
import { createClient } from '@/lib/supabase'
import { ClearAuthButton } from '@/components/ClearAuthButton'
import { useEffect, useState } from 'react'

interface DiagnosticResult {
  step: string
  status: 'success' | 'error' | 'warning' | 'pending'
  message: string
  action?: string
}

export function SetupDiagnostic() {
  const [results, setResults] = useState<DiagnosticResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    runDiagnostics()
  }, [])

  const runDiagnostics = async () => {
    const diagnostics: DiagnosticResult[] = []

    // Check environment variables
    diagnostics.push({
      step: "Environment Variables",
      status: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'success' : 'error',
      message: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
        ? "Supabase environment variables found" 
        : "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
      action: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY 
        ? undefined 
        : "Create .env.local file with your Supabase credentials"
    })

    // Check Supabase connection
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.getSession()
      
      diagnostics.push({
        step: "Supabase Connection",
        status: error ? 'error' : 'success',
        message: error ? `Connection failed: ${error.message}` : "Successfully connected to Supabase",
        action: error ? "Check your Supabase URL and API key" : undefined
      })
    } catch (error) {
      diagnostics.push({
        step: "Supabase Connection",
        status: 'error',
        message: `Failed to initialize Supabase: ${error}`,
        action: "Check your environment variables and Supabase configuration"
      })
    }

    // Check Google OAuth provider
    try {
      const supabase = createClient()
      // This will show available providers
      diagnostics.push({
        step: "Google OAuth Setup",
        status: 'warning',
        message: "Google OAuth provider status unknown - test by clicking sign in",
        action: "Complete Google Cloud Console setup and configure Supabase provider"
      })
    } catch (error) {
      diagnostics.push({
        step: "Google OAuth Setup",
        status: 'error',
        message: "Unable to check OAuth providers",
        action: "Ensure Supabase is properly configured"
      })
    }

    setResults(diagnostics)
    setLoading(false)
  }

  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch (status) {
      case 'success':
        return <span className="text-green-500">✅</span>
      case 'error':
        return <span className="text-red-500">❌</span>
      case 'warning':
        return <span className="text-yellow-500">⚠️</span>
      case 'pending':
        return <span className="text-blue-500">⏳</span>
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Setup Diagnostics</h3>
        <div className="flex items-center">
          <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mr-3"></div>
          <span>Running diagnostics...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Setup Diagnostics</h3>
      
      <div className="space-y-4">
        {results.map((result, index) => (
          <div key={index} className="border rounded-lg p-4">
            <div className="flex items-start gap-3">
              {getStatusIcon(result.status)}
              <div className="flex-1">
                <h4 className="font-medium">{result.step}</h4>
                <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                {result.action && (
                  <p className="text-sm text-blue-600 mt-2 font-medium">
                    Action needed: {result.action}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Google OAuth Setup Checklist:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Create Google Cloud project</li>
          <li>• Enable Google+ API and People API</li>
          <li>• Configure OAuth consent screen</li>
          <li>• Create OAuth 2.0 credentials</li>
          <li>• Add redirect URI: <code>https://your-project.supabase.co/auth/v1/callback</code></li>
          <li>• Configure Google provider in Supabase dashboard</li>
        </ul>
        <p className="text-sm text-blue-600 mt-3">
          <strong>Current site URL:</strong> {process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}
        </p>
      </div>

      <div className="mt-4 flex gap-3">
        <button
          onClick={runDiagnostics}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Re-run Diagnostics
        </button>
        <ClearAuthButton />
      </div>
    </div>
  )
} 