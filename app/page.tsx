"use client";
import { useState } from "react";
import Editor from "../components/Editor";
import LandingPage from "../components/LandingPage";
import { Project } from "@core/siteModel";

const initial: Project = {
  "id": "demo1",
  "title": "Your Website",
  "brandVoice": "professional and welcoming",
  "sitemap": [
    {
      "id": "p1",
      "slug": "home",
      "title": "Home",
      "sections": [
        {
          "id": "s1",
          "blockType": "HERO",
          "data": {
            "headline": "Welcome to Your Website",
            "subheadline": "We're here to help you succeed.",
            "ctaLabel": "Get Started",
            "ctaHref": "#contact"
          }
        },
        {
          "id": "s2",
          "blockType": "FEATURES",
          "data": {
            "title": "What We Offer",
            "items": [
              {
                "heading": "Quality Service",
                "text": "We provide top-notch service to all our clients."
              },
              {
                "heading": "Expert Team",
                "text": "Our team consists of experienced professionals."
              },
              {
                "heading": "Customer Focus",
                "text": "We put our customers first in everything we do."
              }
            ]
          }
        },
        {
          "id": "s3",
          "blockType": "CONTACT",
          "data": {
            "title": "Get in Touch",
            "description": "Ready to get started? We'd love to hear from you.",
            "emailTo": "hello@example.com"
          }
        }
      ]
    }
  ]
};

export default function Page() {
  const [currentView, setCurrentView] = useState<"landing" | "editor">("landing");
  const [initialPrompt, setInitialPrompt] = useState<string>("");

  const handleStartBuilding = (description: string) => {
    setInitialPrompt(description);
    setCurrentView("editor");
  };

  const handleBackToLanding = () => {
    setCurrentView("landing");
    setInitialPrompt("");
  };

  if (currentView === "landing") {
    return <LandingPage onStart={handleStartBuilding} />;
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Top navigation bar */}
      <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
        <button
          onClick={handleBackToLanding}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Start
        </button>
        <div className="text-sm text-gray-500">
          AI Website Builder
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor initial={initial} initialPrompt={initialPrompt} />
      </div>
    </div>
  );
}
