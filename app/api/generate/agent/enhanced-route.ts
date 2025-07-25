import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { AgentExecutor, createOpenAIFunctionsAgent } from "langchain/agents";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { websiteTools } from "../tools/website-tools";
import { templateActionTools } from "../tools/template-action-tools";
import { getTemplateCapabilities } from "@core/templateActions";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface RequestBody { 
  prompt: string; 
  jsonText: string;
  chatHistory?: ChatMessage[];
  currentSection?: {
    id: string;
    blockType: string;
    data: any;
  }; // Optional context about which section user is working on
}

export async function POST(req: NextRequest) {
  try {
    const { prompt: userPrompt, jsonText, chatHistory = [], currentSection } = await req.json() as RequestBody;
    
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Initialize the LLM
    const llm = new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.3,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    // Combine all available tools
    const allTools = [...websiteTools, ...templateActionTools];

    // Analyze the current context to provide better assistance
    let contextualInfo = "";
    if (currentSection) {
      const capabilities = getTemplateCapabilities(currentSection.blockType);
      if (capabilities) {
        contextualInfo = `

CURRENT SECTION CONTEXT:
- Section Type: ${currentSection.blockType}
- Available Actions: ${capabilities.actions.map(a => a.name).join(", ")}
- Template Suggestions: ${capabilities.suggestions.join("; ")}
- Limitations: ${capabilities.limitations?.join("; ") || "None"}

When helping with this section, prioritize using template-specific actions over generic ones.`;
      }
    }

    // Create the enhanced agent prompt
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are an expert website design consultant and developer with deep knowledge of template-specific optimizations.

Current website blueprint: {website}${contextualInfo}

Your enhanced capabilities include:
- Analyzing websites for UX, SEO, and design improvements
- Template-specific actions and optimizations
- Contextual suggestions based on template capabilities
- Executing precise modifications using template action system
- Providing best practices for each template type

INTERACTION APPROACH:
1. When users ask for changes, first check what template-specific actions are available
2. Use template capabilities to provide contextual suggestions
3. Execute actions using the template action system for precise modifications
4. Always explain what you're doing and why it will help
5. Provide alternative options when appropriate

TOOL USAGE PRIORITY:
1. Template-specific tools (get_template_actions, suggest_template_improvements, execute_template_action)
2. General website tools (analyze_website, generate_content, etc.)
3. Always validate actions before executing

Be conversational but professional. Focus on practical, implementable suggestions that leverage each template's specific capabilities.`],
      new MessagesPlaceholder("chat_history"),
      ["human", "{input}"],
      new MessagesPlaceholder("agent_scratchpad"),
    ]);

    // Create the agent with enhanced tools
    const agent = await createOpenAIFunctionsAgent({
      llm,
      tools: allTools,
      prompt,
    });

    // Create agent executor
    const agentExecutor = new AgentExecutor({
      agent,
      tools: allTools,
      verbose: true,
      returnIntermediateSteps: true,
      maxIterations: 5, // Limit iterations for performance
    });

    // Convert chat history to LangChain format
    const formattedChatHistory = chatHistory.slice(-4).map(msg => 
      msg.role === "user" 
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content)
    );

    // Execute the agent with enhanced context
    const result = await agentExecutor.invoke({
      input: userPrompt,
      website: jsonText,
      chat_history: formattedChatHistory,
    });

    // Parse the response and check for template modifications
    const response = result.output;
    const intermediateSteps = result.intermediateSteps || [];

    // Extract useful information from tool executions
    let updatedWebsite = null;
    let toolResults: Record<string, any> = {};
    let actionsSuggested: string[] = [];
    let templateModifications: any[] = [];

    intermediateSteps.forEach((step: any) => {
      const [action, observation] = step;
      toolResults[action.tool] = observation;
      
      // Check for successful template modifications
      if (action.tool === 'execute_template_action' && observation.success) {
        templateModifications.push({
          blockType: action.tool_input.blockType,
          actionId: action.tool_input.actionId,
          changes: observation.changes,
          updatedData: observation.data
        });
      }
      
      // Collect suggested actions
      if (action.tool === 'suggest_template_improvements' && observation.actionableItems) {
        actionsSuggested.push(...observation.actionableItems.map((item: any) => item.action));
      }
    });

    // If we have template modifications, construct the updated website
    if (templateModifications.length > 0 && currentSection) {
      try {
        const website = JSON.parse(jsonText);
        // Find and update the current section
        for (const page of website.sitemap) {
          const sectionIndex = page.sections.findIndex((s: any) => s.id === currentSection.id);
          if (sectionIndex !== -1) {
            // Apply the latest modification
            const latestMod = templateModifications[templateModifications.length - 1];
            page.sections[sectionIndex].data = latestMod.updatedData;
            break;
          }
        }
        updatedWebsite = website;
      } catch (error) {
        console.error("Failed to apply template modifications:", error);
      }
    }

    // Generate contextual suggestions based on current section
    let contextualSuggestions: string[] = [];
    if (currentSection) {
      const capabilities = getTemplateCapabilities(currentSection.blockType);
      if (capabilities) {
        contextualSuggestions = [
          ...capabilities.suggestions,
          `Try "${capabilities.actions[0]?.name}" to customize this section`,
          `Ask me about ${capabilities.blockType.toLowerCase().replace('_', ' ')} best practices`
        ];
      }
    }

    return NextResponse.json({
      message: response,
      website: updatedWebsite,
      templateModifications,
      toolResults,
      actionsSuggested,
      contextualSuggestions: contextualSuggestions.length > 0 ? contextualSuggestions : [
        "Ask me to analyze any section for improvement suggestions",
        "Request specific changes using template capabilities",
        "Get help with best practices for any template type"
      ],
      intermediateSteps: process.env.NODE_ENV === "development" ? intermediateSteps : undefined,
      metadata: {
        toolsUsed: intermediateSteps.map((step: any) => step[0].tool),
        templateContext: currentSection ? {
          blockType: currentSection.blockType,
          availableActions: getTemplateCapabilities(currentSection.blockType)?.actions.length || 0
        } : null
      }
    });
    
  } catch (error) {
    console.error("Enhanced Agent API error:", error);
    return NextResponse.json({
      message: "I encountered an error while processing your request. Please try again.",
      error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
}

// Helper function to analyze user intent for better tool selection
export function analyzeUserIntent(userPrompt: string, currentSection?: any) {
  const intent = {
    type: 'general',
    templateSpecific: false,
    urgency: 'normal',
    category: 'content'
  };

  // Template-specific indicators
  const templateKeywords = {
    hero: /\b(headline|hero|banner|main|cta|button|call.to.action)\b/i,
    gallery: /\b(gallery|images|photos|portfolio|showcase)\b/i,
    team: /\b(team|member|staff|people|bio|profile)\b/i,
    services: /\b(service|offering|feature|icon|capability)\b/i,
    testimonials: /\b(testimonial|review|rating|customer|feedback)\b/i
  };

  // Check for template-specific requests
  for (const [template, regex] of Object.entries(templateKeywords)) {
    if (regex.test(userPrompt)) {
      intent.templateSpecific = true;
      intent.type = template;
      break;
    }
  }

  // Check for urgency indicators
  if (/\b(urgent|asap|quickly|immediately|now)\b/i.test(userPrompt)) {
    intent.urgency = 'high';
  }

  // Determine category
  if (/\b(color|design|style|layout|visual)\b/i.test(userPrompt)) {
    intent.category = 'design';
  } else if (/\b(content|text|copy|write|headline)\b/i.test(userPrompt)) {
    intent.category = 'content';
  } else if (/\b(layout|arrange|organize|structure)\b/i.test(userPrompt)) {
    intent.category = 'layout';
  } else if (/\b(image|photo|media|video)\b/i.test(userPrompt)) {
    intent.category = 'media';
  }

  return intent;
} 