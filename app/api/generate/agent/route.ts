import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { AgentExecutor, createOpenAIFunctionsAgent } from "langchain/agents";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { websiteTools } from "../tools/website-tools";
import { getUserFromRequest } from "@/lib/supabaseServer";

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

    const { prompt: userPrompt, jsonText, chatHistory = [] } = await req.json() as RequestBody;
    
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

    // Create the agent prompt
    const prompt = ChatPromptTemplate.fromMessages([
      ["system", `You are an expert website design consultant and developer. You help users create and optimize websites.

Current website blueprint: {website}

Your capabilities include:
- Analyzing websites for UX, SEO, and design improvements
- Generating appropriate content for different business types
- Creating color palettes and design suggestions
- Optimizing for mobile responsiveness
- Suggesting A/B tests for optimization
- Providing SEO recommendations

When users ask for help:
1. Use your tools to analyze their current website
2. Provide specific, actionable recommendations
3. If they want changes, generate the new content/structure
4. Always explain your reasoning and provide context

Be conversational but professional. Focus on practical, implementable suggestions.`],
      new MessagesPlaceholder("chat_history"),
      ["human", "{input}"],
      new MessagesPlaceholder("agent_scratchpad"),
    ]);

    // Create the agent
    const agent = await createOpenAIFunctionsAgent({
      llm,
      tools: websiteTools,
      prompt,
    });

    // Create agent executor
    const agentExecutor = new AgentExecutor({
      agent,
      tools: websiteTools,
      verbose: true,
      returnIntermediateSteps: true,
    });

    // Convert chat history to LangChain format
    const formattedChatHistory = chatHistory.slice(-4).map(msg => 
      msg.role === "user" 
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content)
    );

    // Execute the agent
    const result = await agentExecutor.invoke({
      input: userPrompt,
      website: jsonText,
      chat_history: formattedChatHistory,
    });

    // Parse the response to see if we need to update the website
    const response = result.output;
    const intermediateSteps = result.intermediateSteps || [];

    // Check if any tools returned website modifications
    let updatedWebsite = null;
    let toolResults: Record<string, any> = {};

    intermediateSteps.forEach((step: any) => {
      const [action, observation] = step;
      toolResults[action.tool] = observation;
      
      // If the generate_content tool was used, we might want to update the website
      if (action.tool === "generate_content" && observation.content) {
        // Here you could implement logic to automatically apply content changes
        // For now, we'll just include it in the response
      }
    });

    // Format response with tool results
    const responseWithTools = result.output + "\n\nTool Results:\n" + 
      Object.entries(toolResults)
        .map(([tool, result]) => `${tool}: ${JSON.stringify(result, null, 2)}`)
        .join("\n");

    return NextResponse.json({
      message: responseWithTools,
      toolResults
    });
    
  } catch (error) {
    console.error("Agent API error:", error);
    return NextResponse.json({
      message: "I encountered an error while processing your request. Please try again.",
      error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
}

// Additional helper functions for the agent

async function analyzeUserRequestAndSelectTools(userPrompt: string, currentWebsite: string) {
  // This function could use a smaller LLM to pre-select which tools to use
  // based on the user's request, making the agent more efficient
  
  const analysisPrompts = {
    analysis: /\b(analyze|review|check|audit|improve|optimize)\b/i,
    content: /\b(content|copy|text|headline|description|write)\b/i,
    design: /\b(color|palette|design|style|theme|look)\b/i,
    seo: /\b(seo|search|google|ranking|keywords)\b/i,
    mobile: /\b(mobile|responsive|tablet|phone)\b/i,
    testing: /\b(test|experiment|ab|conversion|optimize)\b/i
  };

  const recommendedTools = [];
  
  if (analysisPrompts.analysis.test(userPrompt)) {
    recommendedTools.push("analyze_website");
  }
  if (analysisPrompts.content.test(userPrompt)) {
    recommendedTools.push("generate_content");
  }
  if (analysisPrompts.design.test(userPrompt)) {
    recommendedTools.push("generate_color_palette");
  }
  if (analysisPrompts.seo.test(userPrompt)) {
    recommendedTools.push("optimize_seo");
  }
  if (analysisPrompts.mobile.test(userPrompt)) {
    recommendedTools.push("analyze_responsive");
  }
  if (analysisPrompts.testing.test(userPrompt)) {
    recommendedTools.push("generate_ab_test");
  }

  return recommendedTools;
} 