import { z } from "zod";

// Base action interface
export interface TemplateAction {
  id: string;
  name: string;
  description: string;
  schema: z.ZodSchema;
  category: 'content' | 'design' | 'layout' | 'media' | 'interaction';
  complexity: 'simple' | 'medium' | 'complex';
}

// Template capabilities interface
export interface TemplateCapabilities {
  blockType: string;
  actions: TemplateAction[];
  suggestions: string[];
  limitations?: string[];
}

// Action result interface
export interface ActionResult {
  success: boolean;
  data?: any;
  message?: string;
  errors?: string[];
}

// Generic action schemas
export const ContentActionSchema = z.object({
  type: z.literal('content'),
  field: z.string(),
  value: z.string()
});

export const LayoutActionSchema = z.object({
  type: z.literal('layout'),
  property: z.string(),
  value: z.string()
});

export const MediaActionSchema = z.object({
  type: z.literal('media'),
  action: z.enum(['add', 'remove', 'replace', 'reorder']),
  index: z.number().optional(),
  media: z.any().optional()
});

export const DesignActionSchema = z.object({
  type: z.literal('design'),
  property: z.string(),
  value: z.string()
});

// Hero with Image specific actions
export const HeroWithImageActions: TemplateAction[] = [
  {
    id: 'change_headline',
    name: 'Change Headline',
    description: 'Update the main headline text',
    schema: ContentActionSchema,
    category: 'content',
    complexity: 'simple'
  },
  {
    id: 'change_image',
    name: 'Change Hero Image',
    description: 'Replace the hero image with a new one',
    schema: MediaActionSchema,
    category: 'media',
    complexity: 'medium'
  },
  {
    id: 'change_layout',
    name: 'Change Layout',
    description: 'Switch between image-left, image-right, image-background, or split-screen',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  },
  {
    id: 'add_secondary_cta',
    name: 'Add Secondary CTA',
    description: 'Add or modify a secondary call-to-action button',
    schema: ContentActionSchema,
    category: 'content',
    complexity: 'simple'
  },
  {
    id: 'adjust_overlay',
    name: 'Adjust Image Overlay',
    description: 'Add, remove, or modify image overlay effects',
    schema: DesignActionSchema,
    category: 'design',
    complexity: 'medium'
  }
];

// Gallery specific actions
export const GalleryActions: TemplateAction[] = [
  {
    id: 'add_images',
    name: 'Add Images',
    description: 'Add new images to the gallery',
    schema: MediaActionSchema,
    category: 'media',
    complexity: 'medium'
  },
  {
    id: 'change_layout',
    name: 'Change Gallery Layout',
    description: 'Switch between grid, masonry, carousel, slider, or lightbox',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  },
  {
    id: 'adjust_columns',
    name: 'Adjust Columns',
    description: 'Change the number of columns in grid layout',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  },
  {
    id: 'toggle_captions',
    name: 'Toggle Captions',
    description: 'Show or hide image captions',
    schema: LayoutActionSchema,
    category: 'design',
    complexity: 'simple'
  },
  {
    id: 'reorder_images',
    name: 'Reorder Images',
    description: 'Change the order of images in the gallery',
    schema: MediaActionSchema,
    category: 'media',
    complexity: 'medium'
  }
];

// Team specific actions
export const TeamActions: TemplateAction[] = [
  {
    id: 'add_member',
    name: 'Add Team Member',
    description: 'Add a new team member to the section',
    schema: z.object({
      type: z.literal('add_member'),
      member: z.object({
        name: z.string(),
        role: z.string(),
        bio: z.string().optional(),
        image: z.any().optional(),
        skills: z.array(z.string()).optional(),
        social: z.record(z.string()).optional()
      })
    }),
    category: 'content',
    complexity: 'complex'
  },
  {
    id: 'update_member_bio',
    name: 'Update Member Bio',
    description: 'Update a team member\'s biography',
    schema: z.object({
      type: z.literal('update_bio'),
      memberIndex: z.number(),
      bio: z.string()
    }),
    category: 'content',
    complexity: 'simple'
  },
  {
    id: 'change_team_layout',
    name: 'Change Team Layout',
    description: 'Switch between grid, carousel, or list layout',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  },
  {
    id: 'update_social_links',
    name: 'Update Social Links',
    description: 'Add or update social media links for team members',
    schema: z.object({
      type: z.literal('update_social'),
      memberIndex: z.number(),
      social: z.record(z.string())
    }),
    category: 'content',
    complexity: 'medium'
  }
];

// Services specific actions
export const ServicesActions: TemplateAction[] = [
  {
    id: 'add_service',
    name: 'Add Service',
    description: 'Add a new service to the section',
    schema: z.object({
      type: z.literal('add_service'),
      service: z.object({
        title: z.string(),
        description: z.string(),
        icon: z.object({
          type: z.enum(['image', 'svg', 'emoji', 'icon-font']),
          src: z.string(),
          alt: z.string()
        }),
        features: z.array(z.string()).optional()
      })
    }),
    category: 'content',
    complexity: 'complex'
  },
  {
    id: 'update_service_icon',
    name: 'Update Service Icon',
    description: 'Change the icon for a specific service',
    schema: z.object({
      type: z.literal('update_icon'),
      serviceIndex: z.number(),
      icon: z.object({
        type: z.enum(['image', 'svg', 'emoji', 'icon-font']),
        src: z.string(),
        alt: z.string()
      })
    }),
    category: 'design',
    complexity: 'medium'
  },
  {
    id: 'change_services_layout',
    name: 'Change Services Layout',
    description: 'Switch between grid, list, or carousel layout',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  }
];

// Testimonials specific actions
export const TestimonialsActions: TemplateAction[] = [
  {
    id: 'add_testimonial',
    name: 'Add Testimonial',
    description: 'Add a new customer testimonial',
    schema: z.object({
      type: z.literal('add_testimonial'),
      testimonial: z.object({
        quote: z.string(),
        author: z.string(),
        role: z.string(),
        company: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
        image: z.any().optional()
      })
    }),
    category: 'content',
    complexity: 'complex'
  },
  {
    id: 'update_testimonial_rating',
    name: 'Update Rating',
    description: 'Change the star rating for a testimonial',
    schema: z.object({
      type: z.literal('update_rating'),
      testimonialIndex: z.number(),
      rating: z.number().min(1).max(5)
    }),
    category: 'content',
    complexity: 'simple'
  },
  {
    id: 'change_testimonials_layout',
    name: 'Change Testimonials Layout',
    description: 'Switch between grid, carousel, or single layout',
    schema: LayoutActionSchema,
    category: 'layout',
    complexity: 'simple'
  }
];

// Template capabilities map
export const TEMPLATE_CAPABILITIES: Record<string, TemplateCapabilities> = {
  HERO_WITH_IMAGE: {
    blockType: 'HERO_WITH_IMAGE',
    actions: HeroWithImageActions,
    suggestions: [
      'Try changing the layout to image-background for more impact',
      'Add a secondary CTA to give users more options',
      'Adjust the image overlay to improve text readability'
    ],
    limitations: ['Cannot add more than 2 CTA buttons', 'Image must be landscape orientation for best results']
  },
  
  GALLERY: {
    blockType: 'GALLERY',
    actions: GalleryActions,
    suggestions: [
      'Use masonry layout for images with different aspect ratios',
      'Enable captions to provide context for your images',
      'Try carousel layout for featured work highlights'
    ],
    limitations: ['Maximum 50 images recommended for performance', 'All images should be optimized for web']
  },
  
  TEAM: {
    blockType: 'TEAM',
    actions: TeamActions,
    suggestions: [
      'Add team member photos for a more personal touch',
      'Include key skills to highlight expertise',
      'Add social links to increase engagement'
    ],
    limitations: ['Best with 3-12 team members', 'Bio text should be concise for better readability']
  },
  
  SERVICES_WITH_ICONS: {
    blockType: 'SERVICES_WITH_ICONS',
    actions: ServicesActions,
    suggestions: [
      'Use consistent icon style across all services',
      'Keep service descriptions concise and benefit-focused',
      'Add feature lists to highlight key capabilities'
    ],
    limitations: ['Icons should be consistent in style', 'Best with 3-9 services for optimal layout']
  },
  
  TESTIMONIALS_WITH_PHOTOS: {
    blockType: 'TESTIMONIALS_WITH_PHOTOS',
    actions: TestimonialsActions,
    suggestions: [
      'Include customer photos for authenticity',
      'Add star ratings to emphasize satisfaction',
      'Keep quotes concise but impactful'
    ],
    limitations: ['Photos should be professional headshots', 'Quotes should be under 200 characters for readability']
  }
};

// Helper function to get template capabilities
export function getTemplateCapabilities(blockType: string): TemplateCapabilities | null {
  return TEMPLATE_CAPABILITIES[blockType] || null;
}

// Helper function to get available actions for a template
export function getTemplateActions(blockType: string): TemplateAction[] {
  const capabilities = getTemplateCapabilities(blockType);
  return capabilities?.actions || [];
}

// Helper function to validate action against template schema
export function validateTemplateAction(blockType: string, actionId: string, data: any): ActionResult {
  const capabilities = getTemplateCapabilities(blockType);
  if (!capabilities) {
    return { success: false, errors: [`Template type ${blockType} not found`] };
  }
  
  const action = capabilities.actions.find(a => a.id === actionId);
  if (!action) {
    return { success: false, errors: [`Action ${actionId} not supported for ${blockType}`] };
  }
  
  try {
    const validatedData = action.schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    return { success: false, errors: [(error as any).message] };
  }
} 