// Enhanced core types with multi-page and layout support

export type Project = {
  id: string;
  title: string;
  brandVoice: string;
  theme?: ColorSchema;
  sitemap: PageMeta[];
  // New multi-page features
  navigation: NavigationConfig;
  siteSettings: SiteSettings;
  templateSource?: string; // Template ID if created from template
};

export type PageMeta = {
  id: string;
  slug: string;
  title: string;
  sections: SectionMeta[];
  // New page-level features
  meta: PageMetaData;
  settings: PageSettings;
  isHomePage?: boolean;
  parentPageId?: string; // For hierarchical pages
  order: number; // For page ordering
};

export type SectionMeta = {
  id: string;
  blockType: BlockType;
  variant?: string; // light, dark, brand, minimal, bold
  colorOverrides?: Record<string, string>;
  data: any;
  layout?: LayoutConfig;
  animation?: AnimationConfig;
  // Enhanced with layout support
  parentLayoutId?: string;
  cellId?: string;
  order?: number;
};

// Enhanced block types with layout support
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
  | "SERVICES_WITH_ICONS"
  // New layout system
  | "LAYOUT"        // Layout block for columns/grids
  | "NAVIGATION"    // Navigation component
  | "FOOTER";       // Footer component

// Navigation Configuration
export interface NavigationConfig {
  type: 'header' | 'sidebar' | 'mega' | 'simple';
  style: 'minimal' | 'modern' | 'professional' | 'creative';
  position: 'top' | 'top-fixed' | 'sidebar-left' | 'sidebar-right';
  logo?: {
    type: 'text' | 'image';
    content: string; // Text or image URL
    href: string;
  };
  items: NavigationItem[];
  cta?: {
    label: string;
    href: string;
    style: 'button' | 'link' | 'outline';
  };
  showSocial?: boolean;
  socialLinks?: SocialLink[];
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  type: 'internal' | 'external' | 'section' | 'dropdown';
  pageId?: string; // Reference to internal page
  children?: NavigationItem[]; // For dropdown menus
  order: number;
  isVisible: boolean;
}

export interface SocialLink {
  platform: 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'github' | 'youtube';
  url: string;
  label?: string;
}

// Site-level settings
export interface SiteSettings {
  domain?: string;
  favicon?: string;
  analytics?: {
    googleAnalytics?: string;
    facebookPixel?: string;
    customCode?: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    defaultKeywords: string[];
    defaultImage?: string;
    twitterHandle?: string;
    facebookAppId?: string;
  };
  performance: {
    imageOptimization: boolean;
    lazyLoading: boolean;
    minification: boolean;
  };
  features: {
    darkMode: boolean;
    multiLanguage: boolean;
    search: boolean;
    comments: boolean;
  };
}

// Page-level meta data
export interface PageMetaData {
  title: string;
  description: string;
  keywords: string[];
  image?: string;
  canonical?: string;
  robots?: 'index,follow' | 'noindex,nofollow' | 'index,nofollow' | 'noindex,follow';
  openGraph?: {
    title?: string;
    description?: string;
    image?: string;
    type?: string;
  };
  twitter?: {
    card?: 'summary' | 'summary_large_image';
    title?: string;
    description?: string;
    image?: string;
  };
}

// Page-level settings
export interface PageSettings {
  isPublished: boolean;
  isProtected: boolean;
  password?: string;
  requireAuth?: boolean;
  redirectTo?: string;
  hideFromNavigation?: boolean;
  customCSS?: string;
  customJS?: string;
  template?: string; // Layout template
}

// Layout Block Data
export interface LayoutData {
  cells: LayoutCell[];
  columns: number; // 1-4+ columns
  gap: 'none' | 'small' | 'medium' | 'large';
  responsive: {
    mobile: number;
    tablet: number; 
    desktop: number;
  };
  alignment: 'start' | 'center' | 'end' | 'stretch';
  minHeight?: string;
  background?: {
    type: 'none' | 'color' | 'gradient' | 'image';
    value?: string;
    overlay?: {
      color: string;
      opacity: number;
    };
  };
}

export interface LayoutCell {
  id: string;
  blocks: SectionMeta[];
  width: number; // 1-12 CSS Grid units
  order?: number;
  padding?: 'none' | 'small' | 'medium' | 'large';
  background?: {
    type: 'none' | 'color' | 'gradient' | 'image';
    value?: string;
  };
}

// Template Definitions
export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'business' | 'portfolio' | 'ecommerce' | 'blog' | 'landing' | 'personal';
  thumbnail: string;
  preview?: string;
  tags: string[];
  industry?: string[];
  features: string[];
  pages: TemplatePageDefinition[];
  navigation: NavigationConfig;
  siteSettings: SiteSettings;
  theme: ColorSchema;
  isBuiltIn: boolean;
  created: string;
  updated: string;
  author?: string;
  version: string;
}

export interface TemplatePageDefinition {
  id: string;
  slug: string;
  title: string;
  description: string;
  meta: PageMetaData;
  settings: PageSettings;
  sections: SectionMeta[];
  isHomePage?: boolean;
  order: number;
}

// NextJS Export Configuration
export interface NextJSExportConfig {
  outputDir: string;
  includeStaticAssets: boolean;
  optimizeImages: boolean;
  generateSitemap: boolean;
  generateRobots: boolean;
  customDomain?: string;
  environment: 'development' | 'production';
  framework: {
    version: string;
    features: {
      appRouter: boolean;
      typescript: boolean;
      tailwindCSS: boolean;
      eslint: boolean;
    };
  };
}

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
