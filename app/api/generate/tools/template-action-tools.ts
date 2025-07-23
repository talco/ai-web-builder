import { z } from "zod";
import { StructuredTool } from "@langchain/core/tools";
import { 
  getTemplateCapabilities, 
  getTemplateActions, 
  validateTemplateAction,
  TEMPLATE_CAPABILITIES,
  TemplateAction
} from "@core/templateActions";

// Tool to get available actions for a specific template
export class GetTemplateActionsTool extends StructuredTool {
  name = "get_template_actions";
  description = "Get available AI actions for a specific template type";
  
  schema = z.object({
    blockType: z.string().describe("The template block type (e.g., HERO_WITH_IMAGE, GALLERY)"),
    category: z.enum(['content', 'design', 'layout', 'media', 'interaction']).optional().describe("Filter actions by category")
  });

  async _call({ blockType, category }: z.infer<typeof this.schema>) {
    const capabilities = getTemplateCapabilities(blockType);
    
    if (!capabilities) {
      return {
        error: `Template type ${blockType} not found`,
        availableTypes: Object.keys(TEMPLATE_CAPABILITIES)
      };
    }

    let actions = capabilities.actions;
    
    // Filter by category if specified
    if (category) {
      actions = actions.filter(action => action.category === category);
    }

    return {
      blockType: capabilities.blockType,
      actions: actions.map(action => ({
        id: action.id,
        name: action.name,
        description: action.description,
        category: action.category,
        complexity: action.complexity
      })),
      suggestions: capabilities.suggestions,
      limitations: capabilities.limitations,
      totalActions: actions.length
    };
  }
}

// Tool to suggest contextual improvements for a template
export class SuggestTemplateImprovementsTool extends StructuredTool {
  name = "suggest_template_improvements";
  description = "Analyze a template section and suggest specific improvements based on its capabilities";
  
  schema = z.object({
    blockType: z.string().describe("The template block type"),
    currentData: z.any().describe("Current template data"),
    goal: z.enum(['engagement', 'conversion', 'information', 'visual_appeal', 'accessibility']).describe("Primary improvement goal")
  });

  async _call({ blockType, currentData, goal }: z.infer<typeof this.schema>) {
    const capabilities = getTemplateCapabilities(blockType);
    
    if (!capabilities) {
      return { error: `Template type ${blockType} not found` };
    }

    const suggestions = [];
    const actionableItems = [];

    // Template-specific analysis and suggestions
    switch (blockType) {
      case 'HERO_WITH_IMAGE':
        if (goal === 'conversion') {
          if (!currentData.secondaryCtaLabel) {
            suggestions.push("Add a secondary CTA to give users more options");
            actionableItems.push({
              action: 'add_secondary_cta',
              priority: 'high',
              impact: 'Increases conversion rate by 15-25%'
            });
          }
          if (currentData.layout === 'image-left' || currentData.layout === 'image-right') {
            suggestions.push("Consider image-background layout for more dramatic impact");
            actionableItems.push({
              action: 'change_layout',
              priority: 'medium',
              impact: 'Improves visual hierarchy and focus'
            });
          }
        }
        break;

      case 'GALLERY':
        if (goal === 'engagement') {
          if (currentData.layout === 'grid' && currentData.images?.length > 9) {
            suggestions.push("Switch to masonry layout for better visual flow with many images");
            actionableItems.push({
              action: 'change_layout',
              priority: 'medium',
              impact: 'Improves visual interest and browsing experience'
            });
          }
          if (!currentData.showCaptions) {
            suggestions.push("Enable captions to provide context and improve engagement");
            actionableItems.push({
              action: 'toggle_captions',
              priority: 'low',
              impact: 'Increases time spent viewing gallery'
            });
          }
        }
        break;

      case 'TEAM':
        if (goal === 'engagement') {
          const membersWithoutPhotos = currentData.members?.filter((m: any) => !m.image).length || 0;
          if (membersWithoutPhotos > 0) {
            suggestions.push(`Add photos for ${membersWithoutPhotos} team members to increase trust`);
            actionableItems.push({
              action: 'add_member_photos',
              priority: 'high',
              impact: 'Increases trust and personal connection'
            });
          }
        }
        break;

      case 'TESTIMONIALS_WITH_PHOTOS':
        if (goal === 'conversion') {
          const testimonialsWithoutRatings = currentData.testimonials?.filter((t: any) => !t.rating).length || 0;
          if (testimonialsWithoutRatings > 0) {
            suggestions.push("Add star ratings to testimonials for immediate credibility");
            actionableItems.push({
              action: 'update_testimonial_rating',
              priority: 'high',
              impact: 'Increases credibility and conversion rates'
            });
          }
        }
        break;
    }

    return {
      blockType,
      goal,
      suggestions,
      actionableItems,
      availableActions: capabilities.actions.map(a => a.id),
      templateSuggestions: capabilities.suggestions
    };
  }
}

// Tool to execute template actions
export class ExecuteTemplateActionTool extends StructuredTool {
  name = "execute_template_action";
  description = "Execute a specific action on a template with validated data";
  
  schema = z.object({
    blockType: z.string().describe("The template block type"),
    actionId: z.string().describe("The specific action to execute"),
    actionData: z.any().describe("Data for the action"),
    currentData: z.any().describe("Current template data")
  });

  async _call({ blockType, actionId, actionData, currentData }: z.infer<typeof this.schema>) {
    // Validate the action
    const validation = validateTemplateAction(blockType, actionId, actionData);
    
    if (!validation.success) {
      return {
        success: false,
        errors: validation.errors
      };
    }

    // Execute the action based on type
    let updatedData = { ...currentData };
    
    try {
      switch (actionId) {
        case 'change_headline':
          updatedData.headline = actionData.value;
          break;
          
        case 'change_layout':
          updatedData.layout = actionData.value;
          break;
          
        case 'add_secondary_cta':
          updatedData.secondaryCtaLabel = actionData.value;
          updatedData.secondaryCtaHref = actionData.href || '#';
          break;
          
        case 'add_images':
          if (!updatedData.images) updatedData.images = [];
          updatedData.images.push(...(actionData.media || []));
          break;
          
        case 'adjust_columns':
          updatedData.columns = parseInt(actionData.value);
          break;
          
        case 'add_member':
          if (!updatedData.members) updatedData.members = [];
          updatedData.members.push(actionData.member);
          break;
          
        case 'update_member_bio':
          if (updatedData.members && updatedData.members[actionData.memberIndex]) {
            updatedData.members[actionData.memberIndex].bio = actionData.bio;
          }
          break;
          
        case 'add_service':
          if (!updatedData.services) updatedData.services = [];
          updatedData.services.push(actionData.service);
          break;
          
        case 'add_testimonial':
          if (!updatedData.testimonials) updatedData.testimonials = [];
          updatedData.testimonials.push(actionData.testimonial);
          break;
          
        case 'update_testimonial_rating':
          if (updatedData.testimonials && updatedData.testimonials[actionData.testimonialIndex]) {
            updatedData.testimonials[actionData.testimonialIndex].rating = actionData.rating;
          }
          break;
          
        default:
          return {
            success: false,
            errors: [`Action ${actionId} not implemented`]
          };
      }
      
      return {
        success: true,
        data: updatedData,
        message: `Successfully executed ${actionId} on ${blockType}`,
        changes: this.getChangeSummary(actionId, actionData)
      };
      
    } catch (error: any) {
      return {
        success: false,
        errors: [`Failed to execute action: ${error.message}`]
      };
    }
  }
  
  private getChangeSummary(actionId: string, actionData: any): string {
    switch (actionId) {
      case 'change_headline':
        return `Updated headline to: "${actionData.value}"`;
      case 'change_layout':
        return `Changed layout to: ${actionData.value}`;
      case 'add_secondary_cta':
        return `Added secondary CTA: "${actionData.value}"`;
      case 'add_member':
        return `Added team member: ${actionData.member.name}`;
      case 'add_service':
        return `Added service: ${actionData.service.title}`;
      case 'add_testimonial':
        return `Added testimonial from: ${actionData.testimonial.author}`;
      default:
        return `Executed ${actionId}`;
    }
  }
}

// Tool to get contextual help for a specific template
export class GetTemplateHelpTool extends StructuredTool {
  name = "get_template_help";
  description = "Get contextual help and best practices for a specific template";
  
  schema = z.object({
    blockType: z.string().describe("The template block type"),
    helpType: z.enum(['usage', 'best_practices', 'examples', 'troubleshooting']).describe("Type of help needed")
  });

  async _call({ blockType, helpType }: z.infer<typeof this.schema>) {
    const capabilities = getTemplateCapabilities(blockType);
    
    if (!capabilities) {
      return { error: `Template type ${blockType} not found` };
    }

    const helpContent = {
      usage: this.getUsageHelp(blockType),
      best_practices: this.getBestPractices(blockType),
      examples: this.getExamples(blockType),
      troubleshooting: this.getTroubleshooting(blockType)
    };

    return {
      blockType,
      helpType,
      content: helpContent[helpType],
      suggestions: capabilities.suggestions,
      limitations: capabilities.limitations,
      availableActions: capabilities.actions.map(a => ({
        id: a.id,
        name: a.name,
        complexity: a.complexity
      }))
    };
  }
  
  private getUsageHelp(blockType: string): string[] {
    const usageGuides = {
      HERO_WITH_IMAGE: [
        "Use compelling headlines that clearly state your value proposition",
        "Choose high-quality images that support your message",
        "Include a clear call-to-action that guides user behavior",
        "Consider your layout based on content hierarchy"
      ],
      GALLERY: [
        "Organize images in a logical order or by category",
        "Use consistent image sizes and quality",
        "Add descriptive alt text for accessibility",
        "Choose layout based on content type and user goals"
      ],
      TEAM: [
        "Include professional photos for all team members",
        "Write concise but informative bios",
        "Highlight relevant skills and expertise",
        "Add social links to encourage connection"
      ]
    };
    
    return usageGuides[blockType as keyof typeof usageGuides] || ["No specific usage guidance available"];
  }
  
  private getBestPractices(blockType: string): string[] {
    const practices = {
      HERO_WITH_IMAGE: [
        "Keep headlines under 60 characters for mobile readability",
        "Use action-oriented language in CTAs",
        "Ensure good contrast between text and background",
        "Test different layouts to optimize conversion"
      ],
      GALLERY: [
        "Optimize images for web to ensure fast loading",
        "Use consistent aspect ratios when possible",
        "Limit initial display to 12-20 images for performance",
        "Provide context through captions or descriptions"
      ],
      TESTIMONIALS_WITH_PHOTOS: [
        "Use real customer photos for authenticity",
        "Keep quotes concise but specific",
        "Include company names and roles for credibility",
        "Rotate testimonials to show diverse success stories"
      ]
    };
    
    return practices[blockType as keyof typeof practices] || ["No specific best practices available"];
  }
  
  private getExamples(blockType: string): any[] {
    // Return example configurations for the template
    return [
      {
        scenario: "High conversion landing page",
        configuration: "Specific settings for optimal conversion"
      }
    ];
  }
  
  private getTroubleshooting(blockType: string): string[] {
    return [
      "Common issues and solutions will be added here",
      "Performance optimization tips",
      "Accessibility considerations"
    ];
  }
}

// Export all template-specific tools
export const templateActionTools = [
  new GetTemplateActionsTool(),
  new SuggestTemplateImprovementsTool(),
  new ExecuteTemplateActionTool(),
  new GetTemplateHelpTool()
]; 