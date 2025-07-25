import type { Meta, StoryObj } from '@storybook/react';
import { PropertyEditor } from '../components/PropertyEditor';
import { useState } from 'react';

const meta: Meta<typeof PropertyEditor> = {
  title: 'Editor/Property Editor',
  component: PropertyEditor,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Property editor for modifying block data with form validation, array management, and live preview.'
      }
    }
  },
  tags: ['autodocs'],
  argTypes: {
    onSectionUpdate: { action: 'section updated' },
    onClose: { action: 'editor closed' },
  },
  decorators: [
    (Story) => (
      <div style={{ position: 'relative', height: '100vh', backgroundColor: '#f3f4f6' }}>
        <div style={{ padding: '20px' }}>
          <h2 style={{ margin: 0 }}>Property Editor Demo</h2>
          <p style={{ margin: '8px 0', color: '#666' }}>
            The property editor appears as a right sidebar. Click on different stories to see various block types.
          </p>
        </div>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Enhanced Features section with array management
export const FeaturesWithArrays: Story = {
  args: {
    section: {
      id: "features-section",
      blockType: "FEATURES",
      order: 1,
      data: {
        title: "Amazing Features",
        description: "Discover what makes our platform special",
        items: [
          {
            title: "Fast Performance",
            description: "Lightning-fast loading times with optimized code",
            icon: "⚡"
          },
          {
            title: "Responsive Design", 
            description: "Perfect on all devices and screen sizes",
            icon: "📱"
          },
          {
            title: "SEO Optimized",
            description: "Built for search engines and discoverability",
            icon: "🔍"
          }
        ]
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
};

// Services section with complex nested arrays
export const ServicesWithNestedArrays: Story = {
  args: {
    section: {
      id: "services-section",
      blockType: "SERVICES_WITH_ICONS",
      order: 1,
      data: {
        title: "Our Services",
        description: "Professional solutions for your business needs",
        services: [
          {
            title: "Web Development",
            description: "Custom websites and web applications built with modern technologies",
            icon: "💻",
            price: "$2,999",
            features: ["Responsive Design", "SEO Optimization", "Performance Tuning", "Security Hardening"]
          },
          {
            title: "Mobile Apps",
            description: "Native and cross-platform mobile applications",
            icon: "📱", 
            price: "$4,999",
            features: ["iOS Development", "Android Development", "Cross-Platform", "App Store Deployment"]
          }
        ]
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
};

// Team section with social media objects
export const TeamWithSocialMedia: Story = {
  args: {
    section: {
      id: "team-section",
      blockType: "TEAM",
      order: 3,
      data: {
        title: "Meet Our Team",
        description: "The talented people behind our success",
        members: [
          {
            name: "John Doe",
            role: "CEO & Founder",
            bio: "Visionary leader with 15+ years of industry experience driving innovation and growth",
            imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
            social: {
              linkedin: "https://linkedin.com/in/johndoe",
              twitter: "https://twitter.com/johndoe",
              email: "john@example.com"
            }
          },
          {
            name: "Jane Smith",
            role: "CTO",
            bio: "Technical innovator passionate about cutting-edge solutions and scalable architecture",
            imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b669ad95",
            social: {
              linkedin: "https://linkedin.com/in/janesmith",
              github: "https://github.com/janesmith",
              email: "jane@example.com"
            }
          }
        ]
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
};

// Gallery section with image arrays
export const GalleryWithImages: Story = {
  args: {
    section: {
      id: "gallery-section",
      blockType: "GALLERY",
      order: 2,
      data: {
        title: "Our Portfolio",
        description: "A showcase of our recent work and achievements",
        images: [
          {
            url: "https://images.unsplash.com/photo-1561070791-2526d30994b5",
            alt: "Modern office space design",
            caption: "Corporate Office Design"
          },
          {
            url: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea",
            alt: "Restaurant interior design",
            caption: "Restaurant Branding"
          },
          {
            url: "https://images.unsplash.com/photo-1558655146-d09347e92766",
            alt: "Creative workspace setup",
            caption: "Creative Studio Setup"
          }
        ]
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
};

// Testimonials section with rating arrays
export const TestimonialsManagement: Story = {
  args: {
    section: {
      id: "testimonials-section",
      blockType: "TESTIMONIALS_WITH_PHOTOS",
      order: 4,
      data: {
        title: "What Our Clients Say",
        description: "Real feedback from satisfied customers",
        testimonials: [
          {
            quote: "Working with this team was an absolute pleasure. They delivered exactly what we needed, on time and within budget.",
            author: "Jennifer Walsh",
            title: "CEO, TechStart Inc.",
            imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b669ad95",
            rating: 5
          },
          {
            quote: "The level of professionalism and expertise exceeded our expectations. Highly recommend their services!",
            author: "Michael Torres",
            title: "CTO, Innovation Labs", 
            imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
            rating: 5
          }
        ]
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
};

// Empty arrays to demonstrate add functionality
export const EmptyArraysDemo: Story = {
  args: {
    section: {
      id: "empty-features-section",
      blockType: "FEATURES",
      order: 1,
      data: {
        title: "New Features Section",
        description: "Start adding features below",
        items: [] // Empty array to demonstrate add functionality
      }
    }
  },
  render: (args) => {
    const [section, setSection] = useState(args.section);

    return (
      <PropertyEditor
        {...args}
        section={section}
        onSectionUpdate={(sectionId, newData) => {
          console.log('Section updated:', { sectionId, newData });
          setSection({ ...section!, data: newData });
          args.onSectionUpdate?.(sectionId, newData);
        }}
        onClose={() => {
          console.log('Property editor closed');
          args.onClose?.();
        }}
      />
    );
  },
}; 