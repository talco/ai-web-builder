import type { Meta, StoryObj } from '@storybook/react';
import Editor from '../components/Editor';
import { EditorProvider } from '../contexts/EditorContext';

// Mock project data for stories
const mockProject = {
  id: "story-project",
  title: "Sample Website",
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
        title: "Home - Sample Website",
        description: "A beautiful sample website",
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
            headline: "Welcome to Our Website",
            subheadline: "Experience the power of AI-driven web design",
            ctaLabel: "Get Started",
            ctaHref: "#contact"
          }
        },
        {
          id: "features-section",
          blockType: "FEATURES" as const,
          order: 1,
          data: {
            title: "Amazing Features",
            items: [
              {
                title: "Fast Performance",
                description: "Lightning-fast loading times",
                icon: "⚡"
              },
              {
                title: "Responsive Design",
                description: "Perfect on all devices",
                icon: "📱"
              },
              {
                title: "SEO Optimized",
                description: "Built for search engines",
                icon: "🔍"
              }
            ]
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
        type: "internal" as const,
        order: 0,
        isVisible: true
      }
    ]
  },
  siteSettings: {
    seo: {
      defaultTitle: "Sample Website",
      defaultDescription: "A beautiful website built with AI",
      defaultKeywords: []
    },
    analytics: {
      googleAnalytics: "",
      facebookPixel: ""
    },
    performance: {
      imageOptimization: true,
      lazyLoading: true,
      minification: true
    },
    features: {
      darkMode: false,
      multiLanguage: false,
      search: false,
      comments: false
    }
  },
  templateSource: "ai-generated"
};

const meta: Meta<typeof Editor> = {
  title: 'Editor/Main Editor',
  component: Editor,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The main AI-powered website editor component with chat, pages, and JSON editing capabilities.'
      }
    }
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ height: '100vh', width: '100vw' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Default editor state
export const Default: Story = {
  args: {
    initial: mockProject,
  },
  render: (args) => (
    <EditorProvider 
      initialProject={args.initial} 
      onProjectUpdate={(project) => console.log('Project updated:', project.title)}
    >
      <Editor {...args} />
    </EditorProvider>
  ),
};

// Editor with initial prompt
export const WithInitialPrompt: Story = {
  args: {
    initial: mockProject,
    initialPrompt: "Create a modern restaurant website with an elegant menu and online reservations"
  },
  render: (args) => (
    <EditorProvider 
      initialProject={args.initial} 
      onProjectUpdate={(project) => console.log('Project updated:', project.title)}
    >
      <Editor {...args} />
    </EditorProvider>
  ),
};

// Portfolio website example
export const PortfolioWebsite: Story = {
  args: {
    initial: {
      ...mockProject,
      title: "Creative Portfolio",
      brandVoice: "creative, artistic, and inspiring",
      theme: {
        ...mockProject.theme,
        primary: "#7c3aed",
        accent: "#ec4899"
      },
      sitemap: [
        {
          ...mockProject.sitemap[0],
          title: "Portfolio",
          sections: [
            {
              id: "hero-portfolio",
              blockType: "HERO_WITH_IMAGE" as const,
              order: 0,
              data: {
                headline: "Creative Designer",
                subheadline: "Bringing ideas to life through innovative design",
                ctaLabel: "View Portfolio",
                ctaHref: "#portfolio",
                backgroundImage: "https://images.unsplash.com/photo-1558655146-d09347e92766"
              }
            },
            {
              id: "gallery-section",
              blockType: "GALLERY" as const,
              order: 1,
              data: {
                title: "My Work",
                images: [
                  {
                    url: "https://images.unsplash.com/photo-1561070791-2526d30994b5",
                    alt: "Design Project 1",
                    caption: "Brand Identity Design"
                  },
                  {
                    url: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea",
                    alt: "Design Project 2", 
                    caption: "Website Design"
                  }
                ]
              }
            }
          ]
        }
      ]
    }
  },
  render: (args) => (
    <EditorProvider 
      initialProject={args.initial} 
      onProjectUpdate={(project) => console.log('Project updated:', project.title)}
    >
      <Editor {...args} />
    </EditorProvider>
  ),
};

// Business website example
export const BusinessWebsite: Story = {
  args: {
    initial: {
      ...mockProject,
      title: "Business Solutions",
      brandVoice: "professional, trustworthy, and results-driven",
      theme: {
        ...mockProject.theme,
        primary: "#059669",
        accent: "#0d9488"
      },
      sitemap: [
        {
          ...mockProject.sitemap[0],
          title: "Home",
          sections: [
            {
              id: "hero-business",
              blockType: "HERO" as const,
              order: 0,
              data: {
                headline: "Growing Your Business",
                subheadline: "Professional solutions for modern challenges",
                ctaLabel: "Get Started",
                ctaHref: "#contact"
              }
            },
            {
              id: "services-section",
              blockType: "SERVICES_WITH_ICONS" as const,
              order: 1,
              data: {
                title: "Our Services",
                services: [
                  {
                    title: "Consulting",
                    description: "Expert business consulting services",
                    icon: "💼",
                    features: ["Strategy Planning", "Market Analysis", "Growth Planning"]
                  },
                  {
                    title: "Development",
                    description: "Custom software development",
                    icon: "💻",
                    features: ["Web Applications", "Mobile Apps", "API Development"]
                  }
                ]
              }
            }
          ]
        }
      ]
    }
  },
  render: (args) => (
    <EditorProvider 
      initialProject={args.initial} 
      onProjectUpdate={(project) => console.log('Project updated:', project.title)}
    >
      <Editor {...args} />
    </EditorProvider>
  ),
}; 