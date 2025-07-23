"use client";
import React, { useState } from "react";

interface LandingPageProps {
  onStart: (description: string) => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleStart = () => {
    if (!description.trim()) {
      alert("Please describe your website idea first!");
      return;
    }
    
    setLoading(true);
    // Small delay for better UX
    setTimeout(() => {
      onStart(description);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleStart();
    }
  };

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
                Describe your business, website goals, and what you'd like to include:
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Example: I run a small bakery in downtown. I want a website to showcase our fresh breads, allow online orders, and share our story. The style should be warm and artisanal..."
                className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                <span className="hidden sm:inline">Press Ctrl+Enter to start building, or</span>
              </div>
              <button
                onClick={handleStart}
                disabled={loading || !description.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Starting...
                  </span>
                ) : (
                  "Start Building"
                )}
              </button>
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
                disabled={loading}
              >
                <h4 className="font-medium text-gray-800 mb-1">{example.title}</h4>
                <p className="text-sm text-gray-600">{example.description}</p>
              </button>
            ))}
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