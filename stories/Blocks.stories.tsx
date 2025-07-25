import type { Meta, StoryObj } from '@storybook/react';
import Hero from '../components/blocks/Hero';
import HeroWithImage from '../components/blocks/HeroWithImage';
import Features from '../components/blocks/Features';
import Contact from '../components/blocks/Contact';
import Team from '../components/blocks/Team';
import ServicesWithIcons from '../components/blocks/ServicesWithIcons';
import TestimonialsWithPhotos from '../components/blocks/TestimonialsWithPhotos';
import Gallery from '../components/blocks/Gallery';

// Hero Block Stories
const heroMeta: Meta<typeof Hero> = {
  title: 'Blocks/Hero',
  component: Hero,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default heroMeta;

export const DefaultHero: StoryObj<typeof Hero> = {
  args: {
    data: {
      headline: "Build Amazing Websites",
      subheadline: "Create stunning, professional websites with our AI-powered platform",
      ctaLabel: "Get Started",
      ctaHref: "#signup"
    }
  },
};

export const MinimalHero: StoryObj<typeof Hero> = {
  args: {
    data: {
      headline: "Simple & Elegant",
      subheadline: "Less is more",
      ctaLabel: "Learn More",
      ctaHref: "#about"
    }
  },
};

// Hero with Image Stories
const heroImageMeta: Meta<typeof HeroWithImage> = {
  title: 'Blocks/Hero with Image',
  component: HeroWithImage,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultHeroWithImage: StoryObj<typeof HeroWithImage> = {
  args: {
    data: {
      headline: "Creative Design Studio",
      subheadline: "Bringing your vision to life with innovative design solutions",
      ctaLabel: "View Portfolio",
      ctaHref: "#portfolio",
      image: {
        url: "https://images.unsplash.com/photo-1558655146-d09347e92766",
        type: "stock",
        alt: "Creative design workspace"
      },
      layout: "image-background",
      textOverlay: true,
      parallax: false
    }
  },
};

// Features Block Stories
const featuresMeta: Meta<typeof Features> = {
  title: 'Blocks/Features',
  component: Features,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultFeatures: StoryObj<typeof Features> = {
  args: {
    data: {
      title: "Why Choose Us",
      items: [
        {
          heading: "Fast & Reliable",
          text: "Lightning-fast performance with 99.9% uptime guarantee",
          icon: "⚡"
        },
        {
          heading: "Secure & Private",
          text: "Bank-level security with end-to-end encryption",
          icon: "🔒"
        },
        {
          heading: "24/7 Support",
          text: "Round-the-clock customer support whenever you need help",
          icon: "🌟"
        }
      ]
    }
  },
};

// Contact Block Stories
const contactMeta: Meta<typeof Contact> = {
  title: 'Blocks/Contact',
  component: Contact,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultContact: StoryObj<typeof Contact> = {
  args: {
    data: {
      title: "Get In Touch",
      description: "Ready to start your project? Contact us today for a free consultation.",
      emailTo: "hello@example.com"
    }
  },
};

// Team Block Stories  
const teamMeta: Meta<typeof Team> = {
  title: 'Blocks/Team',
  component: Team,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultTeam: StoryObj<typeof Team> = {
  args: {
    data: {
      title: "Meet Our Team",
      description: "The talented people behind our success",
      layout: "grid",
      members: [
        {
          name: "Alex Johnson",
          role: "CEO & Founder",
          bio: "Visionary leader with 15+ years in the industry",
          image: {
            url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
            type: "stock",
            alt: "Alex Johnson, CEO & Founder"
          },
          social: {
            linkedin: "https://linkedin.com/in/alexjohnson",
            twitter: "https://twitter.com/alexjohnson",
            email: "alex@example.com"
          }
        },
        {
          name: "Sarah Chen",
          role: "Lead Designer",
          bio: "Creative expert specializing in user experience design",
          image: {
            url: "https://images.unsplash.com/photo-1494790108755-2616b669ad95",
            type: "stock",
            alt: "Sarah Chen, Lead Designer"
          },
          social: {
            linkedin: "https://linkedin.com/in/sarahchen",
            website: "https://sarahdesigns.com",
            email: "sarah@example.com"
          }
        }
      ]
    }
  },
};

// Services Block Stories
const servicesMeta: Meta<typeof ServicesWithIcons> = {
  title: 'Blocks/Services with Icons',
  component: ServicesWithIcons,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultServicesWithIcons: StoryObj<typeof ServicesWithIcons> = {
  args: {
    data: {
      title: "Our Services",
      description: "Professional solutions for your business needs",
      layout: "grid",
      services: [
        {
          title: "Web Development",
          description: "Custom websites and web applications built with modern technologies",
          icon: {
            type: "emoji",
            src: "💻",
            alt: "Web Development Icon"
          },
          features: ["Responsive Design", "SEO Optimization", "Performance Tuning", "Security Hardening"]
        },
        {
          title: "Mobile Apps",
          description: "Native and cross-platform mobile applications for iOS and Android",
          icon: {
            type: "emoji",
            src: "📱",
            alt: "Mobile Apps Icon"
          },
          features: ["iOS Development", "Android Development", "Cross-Platform", "App Store Deployment"]
        },
        {
          title: "Digital Marketing",
          description: "Strategic marketing campaigns to grow your online presence",
          icon: {
            type: "emoji",
            src: "📈",
            alt: "Digital Marketing Icon"
          },
          features: ["SEO Strategy", "Social Media", "Content Marketing", "Analytics & Reporting"]
        }
      ]
    }
  },
};

// Testimonials Block Stories
const testimonialsMeta: Meta<typeof TestimonialsWithPhotos> = {
  title: 'Blocks/Testimonials with Photos',
  component: TestimonialsWithPhotos,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultTestimonialsWithPhotos: StoryObj<typeof TestimonialsWithPhotos> = {
  args: {
    data: {
      title: "What Our Clients Say",
      description: "Real feedback from satisfied customers",
      layout: "grid",
      testimonials: [
        {
          quote: "Working with this team was an absolute pleasure. They delivered exactly what we needed, on time and within budget.",
          author: "Jennifer Walsh",
          role: "CEO, TechStart Inc.",
          image: {
            url: "https://images.unsplash.com/photo-1494790108755-2616b669ad95",
            type: "stock",
            alt: "Jennifer Walsh, CEO"
          },
          rating: 5
        },
        {
          quote: "The level of professionalism and expertise exceeded our expectations. Highly recommend their services!",
          author: "Michael Torres",
          role: "CTO, Innovation Labs",
          image: {
            url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
            type: "stock",
            alt: "Michael Torres, CTO"
          },
          rating: 5
        }
      ]
    }
  },
};

// Gallery Block Stories
const galleryMeta: Meta<typeof Gallery> = {
  title: 'Blocks/Gallery',
  component: Gallery,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export const DefaultGallery: StoryObj<typeof Gallery> = {
  args: {
    data: {
      title: "Our Portfolio",
      description: "A showcase of our recent work and achievements",
      layout: "grid",
      columns: 3,
      showCaptions: false,
      showNavigation: true,
      autoplay: false,
      spacing: "normal",
      images: [
        {
          url: "https://images.unsplash.com/photo-1561070791-2526d30994b5",
          type: "stock",
          alt: "Modern office space"
        },
        {
          url: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea",
          type: "stock",
          alt: "Restaurant interior"
        },
        {
          url: "https://images.unsplash.com/photo-1558655146-d09347e92766",
          type: "stock",
          alt: "Creative workspace"
        },
        {
          url: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43",
          type: "stock",
          alt: "Architecture design"
        },
        {
          url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
          type: "stock",
          alt: "Brand identity design"
        },
        {
          url: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0",
          type: "stock",
          alt: "Web development setup"
        }
      ]
    }
  },
}; 