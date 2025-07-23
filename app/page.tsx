"use client";
import { useState } from "react";
import Editor from "../components/Editor";
import LandingPage from "../components/LandingPage";
import { Project } from "@core/siteModel";
import { colorSchemas } from "@core/colorSchemas";

const initial: Project = {
  "id": "demo1",
  "title": "Modern Creative Agency",
  "brandVoice": "innovative, creative, and results-driven",
  "theme": colorSchemas.creative,
  "sitemap": [
    {
      "id": "p1",
      "slug": "home",
      "title": "Home",
      "sections": [
        {
          "id": "s1",
          "blockType": "HERO_WITH_IMAGE",
          "variant": "light",
          "data": {
            "headline": "We Craft Digital Experiences That Matter",
            "subheadline": "Transform your ideas into stunning digital realities with our creative expertise and innovative solutions.",
            "ctaLabel": "Start Your Project",
            "ctaHref": "#contact",
            "secondaryCtaLabel": "View Our Work",
            "secondaryCtaHref": "#gallery",
            "image": {
              "type": "placeholder",
              "url": "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop",
              "alt": "Creative team collaborating on digital design",
              "aspectRatio": "16:9",
              "position": "center"
            },
            "layout": "image-right",
            "textOverlay": false
          }
        },
        {
          "id": "s2",
          "blockType": "SERVICES_WITH_ICONS",
          "variant": "light",
          "data": {
            "title": "Our Expertise",
            "description": "We combine creativity with technology to deliver exceptional results.",
            "layout": "grid",
            "services": [
              {
                "title": "Web Design",
                "description": "Beautiful, responsive websites that convert visitors into customers.",
                "icon": {
                  "type": "emoji",
                  "src": "🎨",
                  "alt": "Design icon"
                },
                "features": ["Responsive Design", "SEO Optimized", "Fast Loading"]
              },
              {
                "title": "Brand Identity",
                "description": "Comprehensive brand strategies that make you stand out from the competition.",
                "icon": {
                  "type": "emoji",
                  "src": "🚀",
                  "alt": "Brand icon"
                },
                "features": ["Logo Design", "Brand Guidelines", "Marketing Materials"]
              },
              {
                "title": "Digital Marketing",
                "description": "Data-driven marketing campaigns that drive real business growth.",
                "icon": {
                  "type": "emoji",
                  "src": "📊",
                  "alt": "Marketing icon"
                },
                "features": ["Social Media", "Content Strategy", "Analytics"]
              }
            ]
          }
        },
        {
          "id": "s3",
          "blockType": "GALLERY",
          "variant": "light",
          "data": {
            "title": "Our Recent Work",
            "description": "Explore some of our latest projects and creative solutions.",
            "layout": "grid",
            "columns": 3,
            "showCaptions": true,
            "images": [
              {
                "type": "placeholder",
                "url": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
                "alt": "E-commerce website project"
              },
              {
                "type": "placeholder", 
                "url": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
                "alt": "Mobile app interface design"
              },
              {
                "type": "placeholder",
                "url": "https://images.unsplash.com/photo-1555421689-491a97ff2040?w=600&h=400&fit=crop",
                "alt": "Brand identity project"
              },
              {
                "type": "placeholder",
                "url": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&h=400&fit=crop",
                "alt": "Digital marketing campaign"
              },
              {
                "type": "placeholder",
                "url": "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&h=400&fit=crop",
                "alt": "Web development project"
              },
              {
                "type": "placeholder",
                "url": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop",
                "alt": "Team collaboration project"
              }
            ]
          }
        },
        {
          "id": "s4",
          "blockType": "TEAM",
          "variant": "light",
          "data": {
            "title": "Meet Our Creative Team",
            "description": "Passionate professionals dedicated to bringing your vision to life.",
            "layout": "grid",
            "members": [
              {
                "name": "Sarah Chen",
                "role": "Creative Director",
                "bio": "Leading creative strategy with over 10 years of experience in digital design and brand development.",
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop",
                  "alt": "Sarah Chen, Creative Director"
                },
                "skills": ["Brand Strategy", "Creative Direction", "Team Leadership"],
                "social": {
                  "linkedin": "https://linkedin.com/in/sarahchen",
                  "email": "sarah@agency.com"
                }
              },
              {
                "name": "Marcus Rodriguez",
                "role": "Lead Developer",
                "bio": "Full-stack developer passionate about creating seamless user experiences through clean, efficient code.",
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
                  "alt": "Marcus Rodriguez, Lead Developer"
                },
                "skills": ["React", "Node.js", "DevOps"],
                "social": {
                  "linkedin": "https://linkedin.com/in/marcusrodriguez",
                  "email": "marcus@agency.com"
                }
              },
              {
                "name": "Emma Thompson",
                "role": "UX Designer",
                "bio": "UX specialist focused on creating intuitive, user-centered designs that solve real problems.",
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
                  "alt": "Emma Thompson, UX Designer"
                },
                "skills": ["User Research", "Prototyping", "Design Systems"],
                "social": {
                  "linkedin": "https://linkedin.com/in/emmathompson",
                  "email": "emma@agency.com"
                }
              }
            ]
          }
        },
        {
          "id": "s5",
          "blockType": "TESTIMONIALS_WITH_PHOTOS",
          "variant": "light",
          "data": {
            "title": "What Our Clients Say",
            "description": "Don't just take our word for it - hear from the businesses we've helped grow.",
            "layout": "carousel",
            "testimonials": [
              {
                "quote": "The team transformed our vision into a stunning digital presence. Our website traffic increased by 300% in just three months!",
                "author": "Jennifer Walsh",
                "role": "CEO",
                "company": "TechStart Inc.",
                "rating": 5,
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
                  "alt": "Jennifer Walsh, CEO of TechStart Inc."
                }
              },
              {
                "quote": "Professional, creative, and results-driven. They exceeded our expectations in every way possible.",
                "author": "David Kim",
                "role": "Marketing Director", 
                "company": "GrowthCorp",
                "rating": 5,
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
                  "alt": "David Kim, Marketing Director at GrowthCorp"
                }
              },
              {
                "quote": "The attention to detail and creative approach made all the difference. Highly recommend!",
                "author": "Lisa Martinez",
                "role": "Founder",
                "company": "Creative Studio",
                "rating": 5,
                "image": {
                  "type": "placeholder",
                  "url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
                  "alt": "Lisa Martinez, Founder of Creative Studio"
                }
              }
            ]
          }
        },
        {
          "id": "s6",
          "blockType": "CONTACT",
          "data": {
            "title": "Ready to Start Your Project?",
            "description": "Let's discuss how we can help bring your vision to life.",
            "emailTo": "hello@creativeagency.com"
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
          AI Website Builder - Phase 1 Demo
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor initial={initial} initialPrompt={initialPrompt} />
      </div>
    </div>
  );
}
