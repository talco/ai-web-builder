// Enhanced core types for Phase 1 template expansion

export type Project = {
  id: string;
  title: string;
  brandVoice: string;
  theme?: ColorSchema;
  sitemap: PageMeta[];
};

export type PageMeta = {
  id: string;
  slug: string;
  title: string;
  sections: SectionMeta[];
};

export type SectionMeta = {
  id: string;
  blockType: BlockType;
  variant?: string; // light, dark, brand, minimal, bold
  colorOverrides?: Record<string, string>;
  data: any;
  layout?: LayoutConfig;
  animation?: AnimationConfig;
};

// Enhanced block types for Phase 1
export type BlockType = 
  // Current blocks
  | "HERO"
  | "FEATURES" 
  | "CONTACT"
  // Phase 1 new blocks
  | "HERO_WITH_IMAGE"
  | "GALLERY"
  | "TESTIMONIALS_WITH_PHOTOS"
  | "TEAM"
  | "SERVICES_WITH_ICONS";

// Image asset type
export interface ImageAsset {
  type: 'stock' | 'placeholder' | 'user_uploaded' | 'ai_generated';
  url: string;
  alt: string;
  aspectRatio?: '16:9' | '4:3' | '1:1' | '3:2' | 'auto';
  position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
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

// Enhanced color schema
export interface ColorSchema {
  primary: string;
  secondary: string;
  accent: string;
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

// Layout configuration
export interface LayoutConfig {
  padding?: 'none' | 'small' | 'medium' | 'large';
  margin?: 'none' | 'small' | 'medium' | 'large';
  maxWidth?: 'container' | 'wide' | 'full';
  alignment?: 'left' | 'center' | 'right';
}

// Animation configuration
export interface AnimationConfig {
  type?: 'none' | 'fade' | 'slide' | 'scale';
  duration?: number;
  delay?: number;
}

// Template-specific data types for Phase 1

export interface HeroWithImageData {
  headline: string;
  subheadline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image: ImageAsset;
  layout: 'image-left' | 'image-right' | 'image-background' | 'split-screen';
  textOverlay?: boolean;
  parallax?: boolean;
}

export interface GalleryData {
  title?: string;
  description?: string;
  images: ImageAsset[];
  layout: 'grid' | 'masonry' | 'carousel' | 'slider' | 'lightbox';
  columns?: number;
  showCaptions?: boolean;
  showNavigation?: boolean;
  autoplay?: boolean;
  spacing?: 'tight' | 'normal' | 'loose';
}

export interface TestimonialsWithPhotosData {
  title: string;
  description?: string;
  layout: 'grid' | 'carousel' | 'single';
  testimonials: Array<{
    quote: string;
    author: string;
    role: string;
    company?: string;
    image?: ImageAsset;
    rating?: number;
  }>;
}

export interface TeamData {
  title: string;
  description?: string;
  layout: 'grid' | 'carousel' | 'list';
  members: Array<{
    name: string;
    role: string;
    bio?: string;
    image?: ImageAsset;
    skills?: string[];
    social?: {
      linkedin?: string;
      twitter?: string;
      email?: string;
      website?: string;
    };
  }>;
}

export interface ServicesWithIconsData {
  title: string;
  description?: string;
  layout: 'grid' | 'list' | 'carousel';
  services: Array<{
    title: string;
    description: string;
    icon: {
      type: 'image' | 'svg' | 'emoji' | 'icon-font';
      src: string;
      alt: string;
    };
    link?: string;
    features?: string[];
  }>;
}
