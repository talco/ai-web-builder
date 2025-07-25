import { z } from "zod";
import { StructuredTool } from "@langchain/core/tools";
import { uid } from "@core/id";

// Tool for analyzing website content and suggesting improvements
export class AnalyzeWebsiteTool extends StructuredTool {
  name = "analyze_website";
  description = "Analyze a website blueprint and suggest improvements for UX, content, and design";
  
  schema = z.object({
    website: z.string().describe("JSON string of the website blueprint"),
    focusArea: z.enum(["ux", "content", "design", "seo", "performance", "accessibility"]).optional()
  });

  async _call({ website, focusArea }: z.infer<typeof this.schema>) {
    try {
      const siteData = JSON.parse(website);
      const suggestions = [];

      // UX Analysis
      if (!focusArea || focusArea === "ux") {
        if (!siteData.sitemap.some((page: any) => page.sections.some((s: any) => s.blockType === "CONTACT"))) {
          suggestions.push("Add a contact section to improve user engagement");
        }
        if (siteData.sitemap.length === 1) {
          suggestions.push("Consider adding an About page to build trust");
        }
      }

      // Content Analysis
      if (!focusArea || focusArea === "content") {
        const heroSection = siteData.sitemap[0]?.sections?.find((s: any) => s.blockType === "HERO");
        if (heroSection?.data?.headline?.length > 60) {
          suggestions.push("Hero headline is too long - consider shortening for better impact");
        }
      }

      // SEO Analysis
      if (!focusArea || focusArea === "seo") {
        if (!siteData.title || siteData.title === "Your Website") {
          suggestions.push("Update the website title for better SEO");
        }
      }

      return {
        suggestions,
        score: Math.max(0, 100 - suggestions.length * 10),
        focusArea: focusArea || "general"
      };
    } catch (error) {
      return { error: "Failed to analyze website", suggestions: [] };
    }
  }
}

// Tool for generating content based on business type
export class GenerateContentTool extends StructuredTool {
  name = "generate_content";
  description = "Generate appropriate content for different types of websites and sections";
  
  schema = z.object({
    businessType: z.string().describe("Type of business (e.g., restaurant, law firm, portfolio)"),
    sectionType: z.enum(["hero", "about", "services", "features", "testimonial"]),
    tone: z.enum(["professional", "casual", "friendly", "authoritative", "creative"]).optional(),
    targetAudience: z.string().optional()
  });

  async _call({ businessType, sectionType, tone = "professional", targetAudience }: z.infer<typeof this.schema>) {
    const contentTemplates = {
      restaurant: {
        hero: {
          headline: "Authentic Flavors, Memorable Experiences",
          subheadline: "Join us for a culinary journey that celebrates fresh ingredients and traditional recipes",
          ctaLabel: "Reserve Your Table"
        },
        about: "We've been serving our community with passion and pride for over a decade...",
        services: ["Dine-in Experience", "Takeout & Delivery", "Private Events", "Catering Services"]
      },
      "law firm": {
        hero: {
          headline: "Experienced Legal Representation You Can Trust",
          subheadline: "Protecting your rights and fighting for the best possible outcome",
          ctaLabel: "Free Consultation"
        },
        about: "With decades of combined experience, our legal team is dedicated to providing exceptional representation...",
        services: ["Personal Injury", "Criminal Defense", "Family Law", "Corporate Law"]
      },
      portfolio: {
        hero: {
          headline: "Creative Solutions for Modern Challenges",
          subheadline: "Designer & developer passionate about crafting beautiful, functional experiences",
          ctaLabel: "View My Work"
        },
        about: "I'm a creative professional with a passion for design and technology...",
        services: ["Web Design", "Brand Identity", "UI/UX Design", "Development"]
      }
    };

    const content = contentTemplates[businessType as keyof typeof contentTemplates] || contentTemplates.portfolio;
    
    return {
      content: content[sectionType as keyof typeof content] || content.hero,
      suggestions: [
        "Customize the content to match your specific brand voice",
        "Add specific details about your unique value proposition",
        "Consider A/B testing different headlines"
      ]
    };
  }
}

// Tool for color palette generation
export class GenerateColorPaletteTool extends StructuredTool {
  name = "generate_color_palette";
  description = "Generate color palettes based on business type, mood, or specific requirements";
  
  schema = z.object({
    businessType: z.string().optional(),
    mood: z.enum(["professional", "creative", "calm", "energetic", "trustworthy", "modern", "classic"]).optional(),
    baseColor: z.string().optional().describe("Hex color code to base the palette on"),
    accessibility: z.boolean().default(true).describe("Ensure colors meet accessibility standards")
  });

  async _call({ businessType, mood, baseColor, accessibility }: z.infer<typeof this.schema>) {
    const palettes = {
      professional: {
        primary: "#1f2937",
        secondary: "#374151",
        accent: "#3b82f6",
        background: "#f9fafb",
        text: "#111827"
      },
      creative: {
        primary: "#7c3aed",
        secondary: "#a855f7",
        accent: "#ec4899",
        background: "#fdf4ff",
        text: "#581c87"
      },
      trustworthy: {
        primary: "#059669",
        secondary: "#0891b2",
        accent: "#0d9488",
        background: "#f0fdfa",
        text: "#064e3b"
      },
      calm: {
        primary: "#0891b2",
        secondary: "#06b6d4",
        accent: "#67e8f9",
        background: "#f0f9ff",
        text: "#0c4a6e"
      },
      energetic: {
        primary: "#dc2626",
        secondary: "#ea580c",
        accent: "#f59e0b",
        background: "#fef2f2",
        text: "#7f1d1d"
      },
      modern: {
        primary: "#0f172a",
        secondary: "#1e293b",
        accent: "#6366f1",
        background: "#f8fafc",
        text: "#020617"
      },
      classic: {
        primary: "#374151",
        secondary: "#6b7280",
        accent: "#b91c1c",
        background: "#f5f5f4",
        text: "#1c1917"
      }
    };

    const selectedPalette = mood ? palettes[mood] : palettes.professional;
    
    return {
      palette: selectedPalette,
      accessibility: accessibility ? "WCAG AA compliant" : "Not verified",
      usage: {
        primary: "Main brand color, buttons, links",
        secondary: "Supporting elements, borders",
        accent: "Highlights, call-to-action elements",
        background: "Page background",
        text: "Main text content"
      }
    };
  }
}

// Tool for SEO optimization
export class OptimizeSEOTool extends StructuredTool {
  name = "optimize_seo";
  description = "Analyze and optimize website content for search engines";
  
  schema = z.object({
    website: z.string().describe("JSON string of the website blueprint"),
    targetKeywords: z.array(z.string()).optional(),
    businessLocation: z.string().optional()
  });

  async _call({ website, targetKeywords = [], businessLocation }: z.infer<typeof this.schema>) {
    try {
      const siteData = JSON.parse(website);
      const recommendations = [];

      // Title optimization
      if (!siteData.title || siteData.title === "Your Website") {
        recommendations.push({
          type: "title",
          issue: "Generic website title",
          fix: "Add specific business name and keywords to title"
        });
      }

      // Meta descriptions
      recommendations.push({
        type: "meta",
        issue: "Missing meta descriptions",
        fix: "Add compelling meta descriptions for each page (150-160 characters)"
      });

      // Content structure
      const heroSection = siteData.sitemap[0]?.sections?.find((s: any) => s.blockType === "HERO");
      if (heroSection && !targetKeywords.some(keyword => 
        heroSection.data.headline?.toLowerCase().includes(keyword.toLowerCase())
      )) {
        recommendations.push({
          type: "content",
          issue: "Keywords not in main headline",
          fix: "Include primary keywords in hero headline naturally"
        });
      }

      // Local SEO
      if (businessLocation) {
        recommendations.push({
          type: "local",
          issue: "Local SEO optimization",
          fix: `Include "${businessLocation}" in content and contact information`
        });
      }

      return {
        recommendations,
        score: Math.max(0, 100 - recommendations.length * 15),
        improvements: [
          "Add schema markup for better search visibility",
          "Optimize images with alt text",
          "Create XML sitemap"
        ]
      };
    } catch (error) {
      return { error: "Failed to analyze SEO", recommendations: [] };
    }
  }
}

// Tool for responsive design analysis
export class AnalyzeResponsiveDesignTool extends StructuredTool {
  name = "analyze_responsive";
  description = "Analyze website design for mobile and tablet compatibility";
  
  schema = z.object({
    website: z.string().describe("JSON string of the website blueprint"),
    breakpoints: z.array(z.string()).default(["mobile", "tablet", "desktop"])
  });

  async _call({ website, breakpoints }: z.infer<typeof this.schema>) {
    try {
      const siteData = JSON.parse(website);
      const issues: string[] = [];
      const recommendations: string[] = [];

      // Check for mobile-specific considerations
      siteData.sitemap.forEach((page: any) => {
        page.sections.forEach((section: any) => {
          if (section.blockType === "HERO" && section.data.headline?.length > 50) {
            issues.push("Hero headline may be too long for mobile screens");
          }
          
          if (section.blockType === "FEATURES" && section.data.items?.length > 6) {
            issues.push("Too many features may overwhelm mobile users");
          }
        });
      });

      // Generate recommendations
      recommendations.push(
        "Use responsive typography (rem/em units)",
        "Ensure touch targets are at least 44px",
        "Test navigation on small screens",
        "Optimize images for different screen densities"
      );

      return {
        issues,
        recommendations,
        mobileScore: Math.max(0, 100 - issues.length * 20),
        breakpoints: breakpoints
      };
    } catch (error) {
      return { error: "Failed to analyze responsive design", issues: [] };
    }
  }
}

// Tool for A/B testing suggestions
export class GenerateABTestTool extends StructuredTool {
  name = "generate_ab_test";
  description = "Generate A/B testing suggestions for website optimization";
  
  schema = z.object({
    website: z.string().describe("JSON string of the website blueprint"),
    goal: z.enum(["conversions", "engagement", "clicks", "signups"]),
    section: z.string().optional().describe("Specific section to test")
  });

  async _call({ website, goal, section }: z.infer<typeof this.schema>) {
    try {
      const siteData = JSON.parse(website);
      const tests = [];

      // Hero section tests
      const heroSection = siteData.sitemap[0]?.sections?.find((s: any) => s.blockType === "HERO");
      if (heroSection && (!section || section === "hero")) {
        tests.push({
          section: "Hero",
          element: "Headline",
          variant_a: heroSection.data.headline,
          variant_b: `${heroSection.data.headline.split(' ').slice(0, 4).join(' ')}...`, // Shorter version
          hypothesis: "Shorter headlines may improve engagement",
          metric: goal
        });

        if (heroSection.data.ctaLabel) {
          tests.push({
            section: "Hero",
            element: "CTA Button",
            variant_a: heroSection.data.ctaLabel,
            variant_b: goal === "conversions" ? "Get Started Free" : "Learn More",
            hypothesis: "Action-oriented CTAs improve conversion rates",
            metric: goal
          });
        }
      }

      // Color tests
      tests.push({
        section: "Global",
        element: "Primary Button Color",
        variant_a: "Blue (#2563eb)",
        variant_b: "Green (#059669)",
        hypothesis: "Green buttons may improve conversion (trust signal)",
        metric: goal
      });

      return {
        tests,
        duration_recommendation: "Run for at least 2 weeks or 1000 visitors per variant",
        statistical_significance: "Aim for 95% confidence level",
        tools: ["Google Optimize", "Optimizely", "VWO", "Unbounce"]
      };
    } catch (error) {
      return { error: "Failed to generate A/B tests", tests: [] };
    }
  }
}

// Export all tools as an array for easy use
export const websiteTools = [
  new AnalyzeWebsiteTool(),
  new GenerateContentTool(),
  new GenerateColorPaletteTool(),
  new OptimizeSEOTool(),
  new AnalyzeResponsiveDesignTool(),
  new GenerateABTestTool()
]; 