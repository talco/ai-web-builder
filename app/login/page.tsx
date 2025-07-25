"use client";
import { useAuth } from "@/contexts/AuthContext";
import { LoginButton } from "@/components/LoginButton";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [description, setDescription] = useState<string | null>(null);

  useEffect(() => {
    // Get description from sessionStorage
    const storedDescription = sessionStorage.getItem('websiteDescription');
    setDescription(storedDescription);
    
    console.log('🔑 [LoginPage] Retrieved description:', storedDescription);
  }, []);

  useEffect(() => {
    // Redirect to editor if user is authenticated
    if (!authLoading && user) {
      console.log('✅ [LoginPage] User authenticated, redirecting to editor');
      router.push('/editor');
    }
  }, [user, authLoading, router]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is already authenticated, show redirecting message
  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">You&apos;re signed in! Redirecting to editor...</p>
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Almost there!
          </h1>
          <p className="text-gray-600">
            Sign in to generate your website
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {description && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 mb-2">Your Website Idea:</h3>
              <p className="text-sm text-blue-700 line-clamp-3">{description}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Sign in to continue
              </h2>
              <p className="text-sm text-gray-600">
                We&apos;ll create your website based on your description
              </p>
            </div>

            <LoginButton className="w-full" />

            <div className="text-center mt-4">
              <p className="text-xs text-gray-500">
                By signing in, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => router.push('/')}
                className="w-full text-gray-600 hover:text-gray-800 text-sm transition-colors"
              >
                ← Back to description
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          Powered by AI • Built with Next.js & Tailwind CSS
        </div>
      </div>
    </div>
  );
} 