import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { z } from "zod";
import { uid } from "@core/id";
import { colorSchemas } from "@core/colorSchemas";
import { getUserFromRequest } from "@/lib/supabaseServer";
import { generateWebsite } from "@/lib/engine/generate";

// Zod schema for validating the generated blueprint.
// `.passthrough()` keeps fields the editor relies on (navigation,
// siteSettings, meta, settings, ...) instead of silently stripping them.
const ProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  brandVoice: z.string(),
  theme: z.any().optional(),
  sitemap: z.array(z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    sections: z.array(z.object({
      id: z.string(),
      blockType: z.enum([
        "HERO", "FEATURES", "CONTACT",
        "HERO_WITH_IMAGE", "GALLERY", "TESTIMONIALS_WITH_PHOTOS",
        "TEAM", "SERVICES_WITH_ICONS",
        "LAYOUT", "NAVIGATION", "FOOTER"
      ]),
      variant: z.string().optional(),
      data: z.any()
    }).passthrough())
  }).passthrough())
}).passthrough();

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface RequestBody { 
  prompt: string; 
  currentProject?: any; // New project object instead of jsonText
  selectedSectionId?: string; // For context-aware editing
  chatHistory?: ChatMessage[];
  // Force blueprint generation (used by the editor's initial auto-generate)
  forceNew?: boolean;
  // Keep for backward compatibility
  jsonText?: string;
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Please sign in to use the AI assistant." },
        { status: 401 }
      );
    }

    const {
      prompt: userPrompt,
      currentProject,
      selectedSectionId,
      jsonText,
      chatHistory = [],
      forceNew
    } = await req.json() as RequestBody;
    
    console.log('📥 [API] Received request:', {
      prompt: userPrompt?.substring(0, 100) + '...',
      hasCurrentProject: !!currentProject,
      selectedSectionId,
      hasJsonText: !!jsonText,
      chatHistoryLength: chatHistory.length
    });
    
    // Handle both new and legacy data formats
    let projectData;
    if (currentProject) {
      projectData = currentProject;
      console.log('📊 [API] Using currentProject data');
    } else if (jsonText) {
      try {
        projectData = JSON.parse(jsonText);
        console.log('📊 [API] Parsed jsonText to projectData');
      } catch (e) {
        projectData = null;
        console.warn('⚠️ [API] Failed to parse jsonText:', e);
      }
    } else {
      projectData = null;
      console.log('📊 [API] No project data provided');
    }
    
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error: "OpenAI API key not configured",
          message: "No OpenAI API key is configured. Add OPENAI_API_KEY to .env.local and restart the dev server."
        },
        { status: 500 }
      );
    }

    // Initialize LangChain ChatOpenAI
    const llm = new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    // Enhanced analysis for website creation vs modification
    const isNewWebsiteRequest = forceNew ?? analyzeUserIntent(userPrompt, projectData);

    if (isNewWebsiteRequest) {
      // Structured multi-step pipeline: plan → per-section content → real
      // images. Progress is streamed to the client as NDJSON lines so the
      // chat can show the build happening live.
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const send = (event: object) =>
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
          try {
            const { project, summary } = await generateWebsite(userPrompt, (message) =>
              send({ type: "progress", message })
            );
            console.log('✅ [API] Engine generated website:', project.title);
            send({ type: "done", updatedProject: project, message: summary });
          } catch (engineError) {
            console.error("Website generation failed:", engineError);
            send({
              type: "error",
              message: friendlyAIError(
                engineError,
                "I couldn't finish building your website just now. Could you tell me a bit more about your business — what it does and who it's for — and I'll try again?"
              ),
            });
          } finally {
            controller.close();
          }
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson; charset=utf-8",
          "Cache-Control": "no-cache",
        },
      });
    }

    let systemPrompt;
    {
      // System prompt for modifying existing websites
      let contextInfo = '';
      
      if (selectedSectionId && projectData) {
        // Find the selected section for context
        const selectedSection = findSectionInProject(projectData, selectedSectionId);
        if (selectedSection) {
          contextInfo = `\n\nCURRENTLY SELECTED SECTION:
- ID: ${selectedSectionId}
- Type: ${selectedSection.blockType}
- Current Data: ${JSON.stringify(selectedSection.data, null, 2)}

The user is focused on editing this specific section. Prioritize changes to this section unless they explicitly mention other parts of the website.`;
        }
      }
      
      systemPrompt = `You are a helpful AI assistant that helps users modify their existing websites.

Current website: ${JSON.stringify(projectData, null, 2)}${contextInfo}

The user wants to make changes to their existing website. You can either:
1. Have a conversation (ask questions, give advice, explain things)
2. Generate/modify the website when the user requests specific changes

If the user is asking for specific website changes, respond with:
{
  "action": "update_website",
  "updatedProject": { ... updated website object ... },
  "message": "brief explanation of what you changed"
}

If the user is just chatting or you need more information, respond with:
{
  "action": "conversation", 
  "message": "your conversational response"
}

IMPORTANT: Return the complete updated project object, not just the changes.`;
    }

    // Convert chat history to LangChain messages
    const messages = [new SystemMessage(systemPrompt)];

    // Add recent chat history for context
    chatHistory.slice(-4).forEach(msg => {
      if (msg.role === "user") {
        messages.push(new HumanMessage(msg.content));
      } else {
        messages.push(new AIMessage(msg.content));
      }
    });

    // Add current user message
    messages.push(new HumanMessage(userPrompt));

    // Call LangChain
    const response = await llm.invoke(messages);
    const responseText = response.content as string;

    {
      // Handle existing website modifications
      let parsedResponse;
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        // If not JSON, treat as plain text conversation
      }

      if (parsedResponse && parsedResponse.action === "update_website") {
        try {
          const updatedProject = parsedResponse.updatedProject || parsedResponse.blueprint; // Support both formats
          
          // Add a proper theme if specified as string
          if (typeof updatedProject.theme === 'string') {
            updatedProject.theme = colorSchemas[updatedProject.theme] || colorSchemas.professional;
          }
          
          const validatedProject = withPreservedSiteChrome(ProjectSchema.parse(updatedProject), projectData);
          console.log('✅ [API] Successfully validated updated project');

          const response = {
            updatedProject: validatedProject,
            message: parsedResponse.message || "I've updated your website!"
          };
          console.log('📤 [API] Sending response:', { message: response.message, projectTitle: validatedProject.title });
          
          return NextResponse.json(response);
        } catch (validationError) {
          console.error("Project validation failed:", validationError);
          return NextResponse.json({
            message: "I tried to update your website but there was an issue. Can you be more specific about what you'd like to change?"
          });
        }
      } else {
        return NextResponse.json({
          message: parsedResponse?.message || responseText
        });
      }
    }
    
  } catch (error) {
    console.error("Blueprint API error:", error);
    return NextResponse.json({
      message: friendlyAIError(
        error,
        "I'm sorry, I encountered an error. Could you try rephrasing your request?"
      )
    });
  }
}

// Turn common AI-provider failures into messages that say what is actually
// wrong, instead of a generic apology. In development the raw error is
// appended so the cause is visible right in the chat.
function friendlyAIError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error);

  if (/invalid[_ ]api[_ ]key|incorrect api key|Unauthorized|\b401\b/i.test(raw)) {
    return "I can't reach the AI provider: the OpenAI API key was rejected. Check OPENAI_API_KEY in .env.local and restart the dev server.";
  }
  if (/insufficient_quota|exceeded your current quota|rate limit|\b429\b/i.test(raw)) {
    return "The OpenAI account is rate-limited or out of credits right now. Check your OpenAI billing, or try again in a minute.";
  }
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|network/i.test(raw)) {
    return "I couldn't reach the AI provider — the server running this app has no network access to api.openai.com right now.";
  }
  if (process.env.NODE_ENV === "development") {
    return `${fallback}\n\nDeveloper detail: ${raw.slice(0, 300)}`;
  }
  return fallback;
}

// Enhanced function to determine if this is a new website request
function analyzeUserIntent(userPrompt: string, currentJsonText: any): boolean {
  // Check if this looks like an initial website creation request
  const newWebsiteIndicators = [
    // Business type mentions
    /\b(portfolio|restaurant|agency|business|company|freelance|startup|store|shop|clinic|firm|studio)\b/i,
    
    // Website creation language
    /\b(create|build|make|design|need|want).*\b(website|site|page)\b/i,
    /\b(website|site|page).*\b(for|about|showcasing|featuring)\b/i,
    
    // Business descriptions
    /\b(showcase|display|feature|promote|advertise|market)\b.*\b(work|portfolio|services|products|business)\b/i,
    
    // Professional descriptions
    /\b(graphic designer|web developer|photographer|consultant|lawyer|doctor|artist|musician)\b/i,
    
    // Feature requests that suggest new site
    /\b(contact form|testimonials|gallery|portfolio|about|services|team)\b/i,
    
    // Complete descriptions
    /\b(clean|modern|professional|creative|minimal|elegant|simple).*\b(aesthetic|design|style|look)\b/i
  ];

  // Check if current website is the default/demo
  const isDefaultWebsite = !currentJsonText || (
    currentJsonText.title === "Modern Creative Agency" ||
    currentJsonText.title === "Your Website" ||
    currentJsonText.title === "Your New Website" ||
    (currentJsonText.sitemap?.length ?? 0) < 2 // Very basic website
  );

  // Check for new website indicators
  const hasNewWebsiteIndicators = newWebsiteIndicators.some(pattern => pattern.test(userPrompt));
  
  // Check if prompt is substantial enough (suggests complete website description)
  const isSubstantialDescription = userPrompt.split(' ').length >= 8;
  
  // Modification indicators (suggest editing existing site)
  const modificationIndicators = [
    /\b(change|update|modify|edit|replace|remove|delete|fix)\b/i,
    /\b(make.*better|improve|optimize|enhance)\b/i
  ];
  
  const hasModificationIndicators = modificationIndicators.some(pattern => pattern.test(userPrompt));
  
  // Decision logic
  if (hasModificationIndicators && !isDefaultWebsite) {
    return false; // Likely a modification request
  }
  
  if (hasNewWebsiteIndicators && isSubstantialDescription) {
    return true; // Likely a new website request
  }
  
  if (isDefaultWebsite && isSubstantialDescription) {
    return true; // Default site + detailed description = new website
  }
  
  return false; // Default to modification/conversation
}

// The LLM often returns only the fields it was asked for; keep the
// navigation and site settings the editor depends on when they're missing.
function withPreservedSiteChrome(project: any, previousProject: any): any {
  const result = { ...project };

  if (!result.navigation) {
    result.navigation = previousProject?.navigation ?? {
      type: "header",
      style: "professional",
      position: "top",
      items: (result.sitemap ?? []).map((page: any, index: number) => ({
        id: `nav-${page.id ?? uid()}`,
        label: page.title ?? "Page",
        href: index === 0 ? "/" : `/${page.slug ?? ""}`,
        type: "internal",
        pageId: page.id,
        order: index,
        isVisible: true,
      })),
    };
  }

  if (!result.siteSettings) {
    result.siteSettings = previousProject?.siteSettings ?? {
      seo: {
        defaultTitle: result.title ?? "Website",
        defaultDescription: result.brandVoice ?? "",
        defaultKeywords: [],
      },
      performance: { imageOptimization: true, lazyLoading: true, minification: true },
      features: { darkMode: false, multiLanguage: false, search: false, comments: false },
    };
  }

  return result;
}

function findSectionInProject(project: any, sectionId: string): any | null {
  for (const sitemapItem of project?.sitemap ?? []) {
    for (const section of sitemapItem.sections ?? []) {
      if (section.id === sectionId) {
        return section;
      }
    }
  }
  return null;
}




