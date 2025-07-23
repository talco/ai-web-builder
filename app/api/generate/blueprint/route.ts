import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { z } from "zod";
import { uid } from "@core/id";

// Zod schema for validating the generated blueprint
const ProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  brandVoice: z.string(),
  sitemap: z.array(z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    sections: z.array(z.object({
      id: z.string(),
      blockType: z.enum(["HERO", "FEATURES", "CONTACT"]),
      data: z.any() // We could make this more specific later
    }))
  }))
});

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
    const { prompt: userPrompt, jsonText, chatHistory = [] } = await req.json() as RequestBody;
    
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Initialize LangChain ChatOpenAI
    const llm = new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    // Analyze if user wants a website update or just conversation
    const isRequestingWebsiteChange = /\b(create|build|make|add|remove|change|update|modify|edit|design|website|page|section|hero|features|contact|color|style|layout)\b/i.test(userPrompt);

    // System prompt for conversation
    const conversationSystemPrompt = `You are a helpful AI assistant that helps users build websites through conversation. 

Current website JSON: ${jsonText}

You can either:
1. Have a conversation (ask questions, give advice, explain things)
2. Generate/modify the website when the user requests changes

If the user is asking for website changes, modifications, or wants to create/update content, respond with:
{
  "action": "update_website",
  "blueprint": { ... new website JSON ... },
  "message": "brief explanation of what you changed"
}

If the user is just chatting, asking questions, or you need more information, respond with:
{
  "action": "conversation",
  "message": "your conversational response"
}

The user's current request seems to be: ${isRequestingWebsiteChange ? 'requesting a website change' : 'having a conversation'}.`;

    const blueprintSystemPrompt = `Generate a complete website blueprint JSON with this EXACT structure:
{
  "id": "unique-id",
  "title": "Website Title",
  "brandVoice": "brief description of brand personality",
  "sitemap": [
    {
      "id": "page-id",
      "slug": "url-slug",
      "title": "Page Title", 
      "sections": [
        {
          "id": "section-id",
          "blockType": "HERO|FEATURES|CONTACT",
          "data": {
            // For HERO:
            "headline": "Main headline",
            "subheadline": "Optional subtitle",
            "ctaLabel": "Button text (optional)",
            "ctaHref": "Button link (optional)"
            
            // For FEATURES:
            "title": "Section title",
            "items": [
              {
                "heading": "Feature name",
                "text": "Feature description"
              }
            ]
            
            // For CONTACT:
            "title": "Contact section title",
            "description": "Optional description",
            "emailTo": "contact@example.com"
          }
        }
      ]
    }
  ]
}

Generate unique IDs and make content relevant to the user's request.
Current website context: ${jsonText}`;

    // Convert chat history to LangChain messages
    const messages = [
      new SystemMessage(isRequestingWebsiteChange ? blueprintSystemPrompt : conversationSystemPrompt)
    ];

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

    // Try to parse as JSON first (for structured responses)
    let parsedResponse;
    try {
      // Extract JSON from response if it exists
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      // If not JSON, treat as plain text conversation
    }

    if (parsedResponse && parsedResponse.action === "update_website") {
      // AI wants to update the website
      try {
        const validatedBlueprint = ProjectSchema.parse(parsedResponse.blueprint);
        return NextResponse.json({
          project: validatedBlueprint,
          message: parsedResponse.message || "I've updated your website blueprint!"
        });
      } catch (validationError) {
        console.error("Blueprint validation failed:", validationError);
        return NextResponse.json({
          message: "I tried to update your website but there was an issue with the generated structure. Let me try a different approach - can you be more specific about what you'd like to change?"
        });
      }
    } else if (parsedResponse && parsedResponse.action === "conversation") {
      // AI wants to have a conversation
      return NextResponse.json({
        message: parsedResponse.message
      });
    } else if (isRequestingWebsiteChange) {
      // User seems to want website changes, try to parse response as blueprint
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const jsonText = jsonMatch ? jsonMatch[0] : responseText;
        const blueprint = JSON.parse(jsonText);
        const validatedBlueprint = ProjectSchema.parse(blueprint);
        
        return NextResponse.json(validatedBlueprint);
      } catch (parseError) {
        console.error("Failed to parse website blueprint:", parseError);
        return NextResponse.json({
          message: "I understand you want to modify the website, but I need more specific details. Could you tell me exactly what you'd like to change? For example: 'Change the headline to...' or 'Add a section about...'"
        });
      }
    } else {
      // Treat as conversation
      return NextResponse.json({
        message: responseText
      });
    }
    
  } catch (error) {
    console.error("Blueprint API error:", error);
    return NextResponse.json({
      message: "I'm sorry, I encountered an error. Could you try rephrasing your request?"
    });
  }
}




