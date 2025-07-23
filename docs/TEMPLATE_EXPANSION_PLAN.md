# Template Expansion Plan: Images & Color Schema Support

## Overview

This document outlines the comprehensive expansion of our website builder template system to include rich visual templates with full color schema support and intelligent image integration.

## Current Template Analysis

### Existing Blocks
- `HERO` - Basic headline/subheadline/CTA
- `FEATURES` - List-based features
- `CONTACT` - Simple contact form

### Limitations
- No image support
- Basic color handling
- Limited visual variety
- No business-specific templates

## 1. Enhanced Visual Block Types

### New Block Types to Implement

```typescript
enum BlockType {
  // Current
  "HERO",
  "FEATURES", 
  "CONTACT",
  
  // New Visual Templates
  "HERO_WITH_IMAGE",           // Split hero with image
  "HERO_VIDEO_BACKGROUND",     // Video/image background hero
  "GALLERY",                   // Image gallery grid
  "TESTIMONIALS_WITH_PHOTOS",  // Customer photos + quotes
  "TEAM",                      // Team member cards with photos
  "SERVICES_WITH_ICONS",       // Services with custom icons/images
  "ABOUT_WITH_IMAGE",          // About section with company photo
  "STATS_BANNER",              // Statistics with background image
  "CTA_WITH_BACKGROUND",       // Call-to-action with image background
  "BLOG_PREVIEW",              // Blog posts with featured images
  "PORTFOLIO_GRID",            // Project showcase grid
  "PRICING_CARDS",             // Pricing tiers with visual elements
  "FAQ_ACCORDION",             // Expandable FAQ section
  "LOCATION_MAP",              // Map integration with business info
  "SOCIAL_PROOF",              // Logos, badges, certifications
}
```

### Template Categories by Business Type

#### **Restaurant Templates**
- Menu cards with food photography
- Chef profile sections
- Food gallery grids
- Location/ambiance photos
- Customer testimonials with photos

#### **Portfolio Templates**
- Project showcase grids
- Case study layouts
- Skill visualization
- Client testimonial cards
- Process timeline with visuals

#### **E-commerce Templates**
- Product feature highlights
- Product comparison tables
- Trust badge sections
- Customer review grids
- Feature benefit cards

#### **Professional Services Templates**
- Team member profiles
- Case study highlights
- Certification displays
- Process/methodology visuals
- Client logo grids

#### **SaaS Templates**
- Feature comparison tables
- Dashboard preview sections
- Customer success stories
- Integration showcase
- Pricing comparison cards

#### **Creative Agency Templates**
- Portfolio project grids
- Creative process timelines
- Team skill showcases
- Client work highlights
- Service offering cards

## 2. Color Schema Integration Strategy

### Core Color Schema Structure

```typescript
interface ColorSchema {
  primary: string;           // Main brand color
  secondary: string;         // Supporting color
  accent: string;           // Highlight/CTA color
  neutral: {
    50: string;   // Lightest backgrounds
    100: string;  // Light backgrounds  
    200: string;  // Borders, dividers
    300: string;  // Disabled states
    400: string;  // Placeholders
    500: string;  // Body text
    600: string;  // Headings
    700: string;  // Dark text
    800: string;  // Darker text
    900: string;  // Darkest text
  };
  success: string;
  warning: string;
  error: string;
}
```

### Template Variant System

```typescript
interface TemplateVariant {
  id: string;
  name: string;
  colorMapping: {
    background: keyof ColorSchema | string;
    text: keyof ColorSchema | string;
    accent: keyof ColorSchema | string;
    border: keyof ColorSchema | string;
  };
  imageStyle: 'overlay' | 'side' | 'background' | 'inline';
}
```

### Color Variant Types

Each template will support multiple color variants:

- **Light Mode**: Light backgrounds, dark text
- **Dark Mode**: Dark backgrounds, light text  
- **Brand Focused**: Heavy use of primary colors
- **Minimal**: Mostly neutral with accent highlights
- **Bold**: High contrast, vibrant colors
- **Monochrome**: Single color with tonal variations
- **Gradient**: Gradient backgrounds with complementary text

### Accessibility Considerations

- All color combinations must meet WCAG AA contrast ratios
- Alternative text for all decorative elements
- Color-blind friendly palette options
- High contrast mode support

## 3. Image Handling Strategy

### Image Asset Structure

```typescript
interface ImageAsset {
  type: 'stock' | 'placeholder' | 'user_uploaded' | 'ai_generated';
  url: string;
  alt: string;
  aspectRatio: '16:9' | '4:3' | '1:1' | '3:2' | 'auto';
  position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  overlay?: {
    type: 'gradient' | 'solid' | 'pattern';
    opacity: number;
    color?: string;
  };
  effects?: {
    blur?: number;
    brightness?: number;
    contrast?: number;
    grayscale?: boolean;
  };
}
```

### Stock Image Integration

#### **Image Sources**
- **Unsplash API**: Free high-quality images
- **Pexels API**: Alternative stock photos
- **Custom placeholder system**: Beautiful placeholders while loading
- **AI image generation**: DALL-E/Midjourney integration for custom graphics

#### **Smart Image Categories**

```typescript
const imageCategories = {
  restaurant: [
    'food photography', 'dining ambiance', 'chef portraits', 
    'fresh ingredients', 'restaurant interior', 'table settings'
  ],
  portfolio: [
    'creative workspace', 'laptop setup', 'design tools', 
    'art materials', 'modern office', 'creative process'
  ],
  business: [
    'office environment', 'team meetings', 'handshakes', 
    'professional headshots', 'business success', 'corporate building'
  ],
  fitness: [
    'gym equipment', 'exercise routines', 'healthy lifestyle', 
    'sports activities', 'active people', 'fitness motivation'
  ],
  travel: [
    'destinations', 'adventure activities', 'landscapes', 
    'cultural experiences', 'journey moments', 'travel planning'
  ],
  technology: [
    'modern devices', 'software interfaces', 'tech workspace', 
    'innovation concepts', 'digital solutions', 'connectivity'
  ]
};
```

### Image Optimization Features

- Automatic format selection (WebP, AVIF fallbacks)
- Responsive image sizing
- Lazy loading implementation
- Progressive image enhancement
- CDN integration for fast delivery

## 4. Enhanced Template Data Structures

### Enhanced Block Schema

```typescript
const EnhancedBlockSchema = z.object({
  id: z.string(),
  blockType: z.enum([...existing_types, ...new_visual_types]),
  variant: z.string().default('default'), // light, dark, brand, minimal, bold
  colorOverrides: z.record(z.string()).optional(), // Custom color overrides
  data: z.union([
    HeroWithImageSchema,
    GallerySchema,
    TestimonialsWithPhotosSchema,
    TeamSchema,
    ServicesWithIconsSchema,
    AboutWithImageSchema,
    StatsBannerSchema,
    CTAWithBackgroundSchema,
    BlogPreviewSchema,
    PortfolioGridSchema,
    PricingCardsSchema,
    FAQAccordionSchema,
    LocationMapSchema,
    SocialProofSchema
  ]),
  layout: z.object({
    padding: z.enum(['none', 'small', 'medium', 'large']),
    margin: z.enum(['none', 'small', 'medium', 'large']),
    maxWidth: z.enum(['container', 'wide', 'full']),
    alignment: z.enum(['left', 'center', 'right'])
  }).optional(),
  animation: z.object({
    type: z.enum(['none', 'fade', 'slide', 'scale']),
    duration: z.number().default(300),
    delay: z.number().default(0)
  }).optional()
});
```

### Specific Template Schemas

#### Hero with Image

```typescript
const HeroWithImageSchema = z.object({
  headline: z.string(),
  subheadline: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  secondaryCtaLabel: z.string().optional(),
  secondaryCtaHref: z.string().optional(),
  image: ImageAssetSchema,
  layout: z.enum(['image-left', 'image-right', 'image-background', 'split-screen']),
  textOverlay: z.boolean().default(false),
  parallax: z.boolean().default(false)
});
```

#### Gallery Schema

```typescript
const GallerySchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  images: z.array(ImageAssetSchema),
  layout: z.enum(['grid', 'masonry', 'carousel', 'slider', 'lightbox']),
  columns: z.number().min(1).max(6).default(3),
  showCaptions: z.boolean().default(false),
  showNavigation: z.boolean().default(true),
  autoplay: z.boolean().default(false),
  spacing: z.enum(['tight', 'normal', 'loose']).default('normal')
});
```

#### Team Schema

```typescript
const TeamSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  layout: z.enum(['grid', 'carousel', 'list']).default('grid'),
  members: z.array(z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string().optional(),
    image: ImageAssetSchema.optional(),
    skills: z.array(z.string()).optional(),
    social: z.object({
      linkedin: z.string().url().optional(),
      twitter: z.string().url().optional(),
      email: z.string().email().optional(),
      website: z.string().url().optional()
    }).optional()
  }))
});
```

#### Services with Icons Schema

```typescript
const ServicesWithIconsSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  layout: z.enum(['grid', 'list', 'carousel']).default('grid'),
  services: z.array(z.object({
    title: z.string(),
    description: z.string(),
    icon: z.object({
      type: z.enum(['image', 'svg', 'emoji', 'icon-font']),
      src: z.string(),
      alt: z.string()
    }),
    link: z.string().url().optional(),
    features: z.array(z.string()).optional()
  }))
});
```

#### Testimonials with Photos Schema

```typescript
const TestimonialsWithPhotosSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  layout: z.enum(['grid', 'carousel', 'single']).default('grid'),
  testimonials: z.array(z.object({
    quote: z.string(),
    author: z.string(),
    role: z.string(),
    company: z.string().optional(),
    image: ImageAssetSchema.optional(),
    rating: z.number().min(1).max(5).optional()
  }))
});
```

## 5. AI Tool Enhancements

### Template Recommendation Tool

```typescript
class TemplateRecommendationTool extends StructuredTool {
  name = "recommend_templates";
  description = "Recommend appropriate templates based on business type and goals";
  
  schema = z.object({
    businessType: z.string(),
    goals: z.array(z.string()),
    targetAudience: z.string(),
    brandPersonality: z.enum(['professional', 'creative', 'modern', 'traditional', 'playful']),
    contentAvailable: z.object({
      hasTeamPhotos: z.boolean(),
      hasProductImages: z.boolean(),
      hasTestimonials: z.boolean(),
      hasPortfolio: z.boolean(),
      hasLocation: z.boolean(),
      hasPricing: z.boolean()
    })
  });

  async _call({ businessType, goals, targetAudience, brandPersonality, contentAvailable }) {
    // Logic to recommend specific templates based on inputs
    // Return prioritized list of template suggestions
  }
}
```

### Advanced Color Palette Tool

```typescript
class AdvancedColorPaletteTool extends StructuredTool {
  name = "generate_advanced_color_palette";
  description = "Generate complete color schemas with accessibility and variants";
  
  schema = z.object({
    businessType: z.string(),
    mood: z.enum(['professional', 'creative', 'energetic', 'calm', 'luxurious', 'approachable']),
    baseColor: z.string().optional(),
    accessibility: z.boolean().default(true),
    includeVariants: z.boolean().default(true)
  });

  async _call({ businessType, mood, baseColor, accessibility, includeVariants }) {
    // Generate complete color schema with variants
    // Ensure accessibility compliance
    // Provide usage guidelines
  }
}
```

### Image Content Suggestion Tool

```typescript
class ImageContentTool extends StructuredTool {
  name = "suggest_images";
  description = "Suggest appropriate images for each template section";
  
  schema = z.object({
    businessType: z.string(),
    sectionType: z.string(),
    mood: z.enum(['professional', 'casual', 'modern', 'classic', 'creative']),
    colorScheme: z.string().optional(),
    targetAudience: z.string()
  });

  async _call({ businessType, sectionType, mood, colorScheme, targetAudience }) {
    // Return curated image suggestions
    // Include search terms for stock photo APIs
    // Provide multiple options per section
  }
}
```

## 6. Implementation Phases

### Phase 1: Foundation Templates (Weeks 1-2)
**Priority: High**
- [ ] Hero with Image (3 layout variants)
- [ ] Gallery (grid and carousel layouts)
- [ ] Testimonials with Photos
- [ ] Basic Team section
- [ ] Services with Icons
- [ ] Enhanced color schema system
- [ ] Basic image integration

### Phase 2: Business-Specific Templates (Weeks 3-4)
**Priority: Medium**
- [ ] Restaurant templates (menu, chef, location)
- [ ] Portfolio templates (project grid, case study)
- [ ] E-commerce templates (product showcase, features)
- [ ] Professional services (about, process, credentials)
- [ ] Advanced color variants
- [ ] Stock photo API integration

### Phase 3: Advanced Features (Weeks 5-6)
**Priority: Medium-Low**
- [ ] Video background support
- [ ] Animation/interaction hints
- [ ] Advanced layout options
- [ ] Custom image effects
- [ ] AI image generation integration
- [ ] Template analytics and optimization

### Phase 4: Polish & Optimization (Week 7)
**Priority: Low**
- [ ] Performance optimization
- [ ] Accessibility audits
- [ ] Template testing across devices
- [ ] Documentation and examples
- [ ] User feedback integration

## 7. Content Generation Strategy

### Smart Defaults System
- Auto-populate with business-appropriate placeholder content
- Suggest image categories based on section type and business
- Generate color-coordinated designs automatically
- Provide multiple layout options per template type

### Progressive Enhancement Approach
1. **Text Foundation**: Start with text-only version
2. **Visual Placeholders**: Add placeholder images and icons
3. **Stock Integration**: Replace with suggested stock photos
4. **Custom Upload**: Allow custom image uploads
5. **AI Generation**: Enable AI-generated custom images
6. **Dynamic Optimization**: A/B test and optimize automatically

### Content Quality Guidelines
- Ensure all text is actionable and benefit-focused
- Maintain consistent tone across all template content
- Optimize for SEO with natural keyword integration
- Include clear calls-to-action in every template
- Provide alternative content variations for A/B testing

## 8. Technical Considerations

### Performance Optimization
- Lazy loading for all images
- WebP/AVIF format support with fallbacks
- CDN integration for global image delivery
- Progressive image enhancement
- Optimized bundle sizes for template code

### Responsive Design
- Mobile-first approach for all templates
- Flexible grid systems
- Touch-friendly interaction elements
- Optimized typography scaling
- Device-specific image optimization

### SEO Considerations
- Semantic HTML structure
- Proper heading hierarchy
- Image alt text automation
- Schema markup integration
- Performance optimization for Core Web Vitals

## Success Metrics

### User Engagement
- Template selection rates by business type
- Customization frequency per template
- Time spent in template editor
- Template completion rates

### Quality Metrics
- Page speed scores across templates
- Accessibility compliance rates
- SEO performance improvements
- User satisfaction ratings

### Business Impact
- Conversion rate improvements
- User retention increases
- Template marketplace expansion
- Customer success story generation

This comprehensive template expansion will transform our website builder from a basic tool into a professional-grade platform capable of creating visually stunning, business-specific websites that compete with custom-designed solutions. 