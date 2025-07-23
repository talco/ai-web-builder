import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { z } from "zod";
import { StructuredOutputParser } from "langchain/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";

// Enhanced Zod schemas for better user understanding
const UserIntentSchema = z.object({
  action: z.enum(["create_website", "modify_content", "change_style", "add_section", "remove_section", "ask_question", "clarify_requirements"]),
  confidence: z.number().min(0).max(1),
  entities: z.object({
    websiteType: z.string().optional(), // "restaurant", "portfolio", "business", etc.
    brandName: z.string().optional(),
    targetAudience: z.string().optional(),
    primaryGoal: z.string().optional(), // "lead generation", "sales", "information", etc.
    sections: z.array(z.string()).optional(), // ["hero", "about", "services", "contact"]
    colors: z.array(z.string()).optional(),
    style: z.string().optional(), // "modern", "classic", "minimalist", etc.
  }),
  requirements: z.array(z.string()),
  questions: z.array(z.string()).optional() // Questions AI needs to ask for clarification
});

// Enhanced project schema with more specific data types
const EnhancedProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  brandVoice: z.string(),
  theme: z.object({
    primaryColor: z.string(),
    secondaryColor: z.string(),
    fontFamily: z.string(),
    style: z.enum(["modern", "classic", "minimalist", "creative", "professional"])
  }),
  sitemap: z.array(z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    sections: z.array(z.object({
      id: z.string(),
      blockType: z.enum(["HERO", "FEATURES", "CONTACT", "ABOUT", "SERVICES", "TESTIMONIALS", "GALLERY"]),
      data: z.record(z.any()) // More flexible than z.any()
    }))
  }))
});

// AI Response schema for structured communication
const AIResponseSchema = z.object({
  action: z.enum(["update_website", "ask_questions", "provide_info", "suggest_improvements"]),
  message: z.string(),
  website: EnhancedProjectSchema.optional(),
  suggestions: z.array(z.string()).optional(),
  questions: z.array(z.string()).optional()
});

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: z.infer<typeof UserIntentSchema>;
    confidence?: number;
  };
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

    const llm = new ChatOpenAI({
      modelName: "gpt-4o-mini",
      temperature: 0.3, // Lower temperature for more structured responses
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    // Step 1: Understand user intent using structured output
    const intentParser = StructuredOutputParser.fromZodSchema(UserIntentSchema);
    const intentPrompt = PromptTemplate.fromTemplate(`
      Analyze the user's message and extract their intent, entities, and requirements.
      
      User message: "{user_message}"
      Current website context: {website_context}
      Chat history: {chat_history}
      
      {format_instructions}
    `);

    const intentChain = intentPrompt.pipe(llm).pipe(intentParser);
    
    const userIntent = await intentChain.invoke({
      user_message: userPrompt,
      website_context: jsonText,
      chat_history: chatHistory.slice(-3).map(m => `${m.role}: ${m.content}`).join('\n'),
      format_instructions: intentParser.getFormatInstructions()
    });

    console.log("Extracted user intent:", userIntent);

    // Step 2: Based on intent, decide what to do
    let aiResponse: z.infer<typeof AIResponseSchema>;

    if (userIntent.confidence < 0.7 || userIntent.questions?.length > 0) {
      // Need clarification
      aiResponse = {
        action: "ask_questions",
        message: "I need a bit more information to help you better.",
        questions: userIntent.questions || [
          "What type of business or purpose is this website for?",
          "Who is your target audience?",
          "What's the main goal visitors should accomplish on your site?"
        ]
      };
    } else if (userIntent.action === "create_website" || userIntent.action === "modify_content") {
      // Generate/update website
      const websiteParser = StructuredOutputParser.fromZodSchema(EnhancedProjectSchema);
      const websitePrompt = PromptTemplate.fromTemplate(`
        Create or modify a website based on the user's requirements.
        
        User intent: {user_intent}
        Current website: {current_website}
        Requirements: {requirements}
        
        Generate a complete website blueprint that addresses all requirements.
        Make sure to include appropriate sections, styling, and content.
        
        {format_instructions}
      `);

      const websiteChain = websitePrompt.pipe(llm).pipe(websiteParser);
      
      const newWebsite = await websiteChain.invoke({
        user_intent: JSON.stringify(userIntent),
        current_website: jsonText,
        requirements: userIntent.requirements.join(", "),
        format_instructions: websiteParser.getFormatInstructions()
      });

      aiResponse = {
        action: "update_website",
        message: `I've ${userIntent.action === "create_website" ? "created" : "updated"} your website based on your requirements!`,
        website: newWebsite
      };
    } else {
      // Handle other intents (questions, suggestions, etc.)
      const responsePrompt = PromptTemplate.fromTemplate(`
        The user asked: "{user_message}"
        Their intent is: {intent}
        Current website context: {website_context}
        
        Provide a helpful response. If you can suggest improvements, include them.
        Be conversational and helpful.
      `);

      const response = await responsePrompt.pipe(llm).invoke({
        user_message: userPrompt,
        intent: userIntent.action,
        website_context: jsonText
      });

      aiResponse = {
        action: "provide_info",
        message: response.content as string,
        suggestions: userIntent.action === "ask_question" ? [
          "Would you like me to add more sections?",
          "Should we adjust the color scheme?",
          "Do you want to modify any content?"
        ] : undefined
      };
    }

    // Validate and return response
    const validatedResponse = AIResponseSchema.parse(aiResponse);
    
    if (validatedResponse.website) {
      const validatedWebsite = EnhancedProjectSchema.parse(validatedResponse.website);
      return NextResponse.json({
        project: validatedWebsite,
        message: validatedResponse.message,
        suggestions: validatedResponse.suggestions,
        questions: validatedResponse.questions,
        metadata: {
          userIntent,
          confidence: userIntent.confidence
        }
      });
    } else {
      return NextResponse.json({
        message: validatedResponse.message,
        suggestions: validatedResponse.suggestions,
        questions: validatedResponse.questions,
        metadata: {
          userIntent,
          confidence: userIntent.confidence
        }
      });
    }
    
  } catch (error) {
    console.error("Enhanced Blueprint API error:", error);
    return NextResponse.json({
      message: "I'm sorry, I encountered an error. Could you try rephrasing your request?",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
} 