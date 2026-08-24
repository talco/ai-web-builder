"use client";
import { useAuth } from '@/contexts/AuthContext'
import { Sidebar } from '@/components/Sidebar'
import Editor from '@/components/Editor'
import { loadLastProject } from '@/lib/projectStore'
import { Project } from '@core/siteModel'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

// Default project structure for new websites
const defaultProject = {
  id: "new-project",
  title: "Your New Website",
  brandVoice: "modern, professional, and user-friendly",
  theme: {
    primary: "#2563eb",
    secondary: "#64748b",
    accent: "#0ea5e9",
    neutral: {
      50: "#f8fafc",
      100: "#f1f5f9",
      200: "#e2e8f0",
      300: "#cbd5e1",
      400: "#94a3b8",
      500: "#64748b",
      600: "#475569",
      700: "#334155",
      800: "#1e293b",
      900: "#0f172a"
    },
    success: "#059669",
    warning: "#d97706",
    error: "#dc2626"
  },
  sitemap: [
    {
      id: "home-page",
      slug: "home",
      title: "Home",
      isHomePage: true,
      meta: {
        title: "Home - Your New Website",
        description: "Welcome to your new website",
        keywords: []
      },
      settings: {
        isPublished: true,
        isProtected: false,
        hideFromNavigation: false
      },
      order: 0,
      sections: [
        {
          id: "hero-section",
          blockType: "HERO" as const,
          order: 0,
          data: {
            headline: "Welcome to Your Website",
            subheadline: "Let's build something amazing together with AI",
            ctaLabel: "Get Started",
            ctaHref: "#contact"
          }
        }
      ]
    }
  ],
  navigation: {
    type: "header" as const,
    style: "professional" as const,
    position: "top" as const,
    items: [
      {
        id: "nav-home",
        label: "Home",
        href: "/",
        type: "page",
        order: 0,
        icon: ""
      }
    ]
  },
  siteSettings: {
    title: "Your New Website",
    description: "A beautiful website built with AI",
    keywords: [],
    language: "en",
    socialLinks: [],
    analytics: {
      googleAnalyticsId: "",
      facebookPixelId: ""
    },
    seo: {
      favicon: "",
      ogImage: ""
    },
    performance: {
      enableImageOptimization: true,
      enableLazyLoading: true,
      enableGzipCompression: true
    }
  },
  templateSource: "ai-generated"
};

export default function EditorPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [initialPrompt, setInitialPrompt] = useState<string | undefined>(undefined)
  const [hasCheckedDescription, setHasCheckedDescription] = useState(false)
  const [storedProject, setStoredProject] = useState<Project | null>(null)
  const [projectLoaded, setProjectLoaded] = useState(false)

  console.log('🎨 [EditorPage] Rendering editor page')
  console.log('   - User:', user?.email || 'Not authenticated')
  console.log('   - Loading:', loading)

  useEffect(() => {
    console.log('🔐 [EditorPage] Checking authentication status')
    
    if (!loading && !user) {
      console.log('❌ [EditorPage] User not authenticated, redirecting to home')
      router.push('/')
      return
    }

    if (user) {
      console.log('✅ [EditorPage] User authenticated:', user.email)
    }
  }, [user, loading, router])

  // Check for stored description after user is authenticated
  useEffect(() => {
    if (user && !hasCheckedDescription) {
      console.log('🔍 [EditorPage] Checking for stored website description')
      
      const storedDescription = sessionStorage.getItem('websiteDescription')
      
      if (storedDescription) {
        console.log('✅ [EditorPage] Found stored description:', storedDescription)
        setInitialPrompt(storedDescription)
        
        // Clear the description after using it to avoid re-triggering
        sessionStorage.removeItem('websiteDescription')
        console.log('🧹 [EditorPage] Cleared stored description')
      } else {
        console.log('ℹ️ [EditorPage] No stored description found')
      }
      
      setHasCheckedDescription(true)
    }
  }, [user, hasCheckedDescription])

  // Load the user's last saved project so work survives refreshes
  useEffect(() => {
    if (user && !projectLoaded) {
      loadLastProject(user.id)
        .then(project => {
          if (project) {
            console.log('📂 [EditorPage] Loaded saved project:', project.title)
            setStoredProject(project)
          }
        })
        .finally(() => setProjectLoaded(true))
    }
  }, [user, projectLoaded])

  // Show loading state while checking authentication
  if (loading || (user && (!hasCheckedDescription || !projectLoaded))) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">
            {loading ? 'Loading...' : 'Preparing your website builder...'}
          </p>
        </div>
      </div>
    )
  }

  // Redirect if not authenticated (handled by useEffect, but this is a fallback)
  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Redirecting to login...</p>
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    )
  }

  console.log('🎨 [EditorPage] Rendering authenticated editor')
  console.log('   - Initial prompt:', initialPrompt || 'None')

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Editor Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        

        {/* Editor Component */}
        <div className="flex-1 min-h-0">
          <Editor
            initial={(storedProject ?? defaultProject) as any}
            initialPrompt={initialPrompt}
          />
        </div>
      </div>
    </div>
  )
} 