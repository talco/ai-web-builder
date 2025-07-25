"use client";
import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LoginButton } from "@/components/LoginButton";
import { SetupDiagnostic } from "@/components/SetupDiagnostic";
import { ManualRedirectButton } from "@/components/ManualRedirectButton";
import { AuthDebugPanel } from "@/components/AuthDebugPanel";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [description, setDescription] = useState("");
  const redirectAttemptedRef = useRef(false);

  console.log('🏠 [LandingPage] Rendering landing page');
  console.log('   - User:', user?.email || 'Not authenticated');
  console.log('   - Auth loading:', authLoading);

  // Redirect to editor if user is already authenticated
  useEffect(() => {
    // Only attempt redirect once
    if (redirectAttemptedRef.current) {
      return;
    }

    console.log('🔄 [LandingPage] Redirect effect triggered');
    console.log('   - authLoading:', authLoading);
    console.log('   - user:', user?.email || 'None');
    
    if (!authLoading && user) {
      console.log('✅ [LandingPage] User already authenticated, redirecting to editor');
      redirectAttemptedRef.current = true;
      router.push('/editor');
    }
  }, [user, authLoading, router]);

  const handleContinue = () => {
    if (!description.trim()) {
      alert('Please enter a description for your website');
      return;
    }
    
    // Store description in sessionStorage
    sessionStorage.setItem('websiteDescription', description);
    console.log('💾 [LandingPage] Stored description:', description);
    
    // Navigate to login page
    router.push('/login');
  };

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

  // If user is authenticated, show redirecting message
  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Redirecting to editor...</p>
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <ManualRedirectButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Website Builder
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Build your perfect website with AI assistance
          </p>
          <p className="text-sm text-gray-500">
            Describe your business and let AI create your website blueprint
          </p>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Tell us about your website
          </h2>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Describe your business, website goals, and what you&apos;d like to include:
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: I run a small bakery in downtown. I want a website to showcase our fresh breads, allow online orders, and share our story. The style should be warm and artisanal..."
                className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="text-center mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Ready to create your website?
                </p>
                <p className="text-xs text-gray-500">
                  We&apos;ll save your idea and guide you through the next steps
                </p>
              </div>
              
              <button
                onClick={handleContinue}
                disabled={!description.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Continue →
              </button>
              
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  Next: Sign in to generate your website
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Examples */}
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-800 mb-4 text-center">
            Need inspiration? Try one of these:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: "Restaurant",
                description: "Family restaurant serving authentic Italian cuisine. Need menu display, online reservations, and contact info. Warm, inviting design."
              },
              {
                title: "Freelance Designer", 
                description: "Freelance graphic designer portfolio. Showcase my work, client testimonials, and easy contact form. Clean, modern aesthetic."
              },
              {
                title: "Local Gym",
                description: "Community fitness center offering group classes and personal training. Need class schedules, membership info, and trainer profiles."
              },
              {
                title: "Tech Startup",
                description: "SaaS platform for project management. Professional look with feature highlights, pricing tiers, and demo request form."
              }
            ].map((example, index) => (
              <button
                key={index}
                onClick={() => setDescription(example.description)}
                className="text-left p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <h4 className="font-medium text-gray-800 mb-1">{example.title}</h4>
                <p className="text-sm text-gray-600">{example.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Setup Diagnostic */}
        <div className="mt-8">
          <SetupDiagnostic />
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          Powered by AI • Built with Next.js & Tailwind CSS
        </div>

        {/* Debug Panel */}
        <AuthDebugPanel />
      </div>
    </div>
  );
} 