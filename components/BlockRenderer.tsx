import React from "react";
import dynamic from "next/dynamic";
import { SectionMeta } from "@core/siteModel";

// Import existing blocks
const Hero = dynamic(() => import("./blocks/Hero"));
const Features = dynamic(() => import("./blocks/Features"));
const Contact = dynamic(() => import("./blocks/Contact"));

// Import new Phase 1 blocks
const HeroWithImage = dynamic(() => import("./blocks/HeroWithImage"));
const Gallery = dynamic(() => import("./blocks/Gallery"));
const TestimonialsWithPhotos = dynamic(() => import("./blocks/TestimonialsWithPhotos"));
const Team = dynamic(() => import("./blocks/Team"));
const ServicesWithIcons = dynamic(() => import("./blocks/ServicesWithIcons"));

const blockMap: Record<string, any> = {
  // Existing blocks
  HERO: Hero,
  FEATURES: Features,
  CONTACT: Contact,
  
  // Phase 1 new blocks
  HERO_WITH_IMAGE: HeroWithImage,
  GALLERY: Gallery,
  TESTIMONIALS_WITH_PHOTOS: TestimonialsWithPhotos,
  TEAM: Team,
  SERVICES_WITH_ICONS: ServicesWithIcons,
};

interface BlockRendererProps {
  section: SectionMeta;
  theme?: any; // Global theme from project
}

export function BlockRenderer({ section, theme }: BlockRendererProps) {
  const { blockType, variant = "light", colorOverrides = {}, data } = section;
  
  const BlockComponent = blockMap[blockType];
  
  if (!BlockComponent) {
    console.warn(`Block type "${blockType}" not found`);
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-lg m-4">
        <p className="text-red-700">
          ⚠️ Block type "{blockType}" not implemented yet
        </p>
      </div>
    );
  }

  // Enhanced props for new templates
  const blockProps = {
    data,
    variant,
    colorOverrides,
    theme, // Pass global theme if needed
  };

  // For backward compatibility with existing simple blocks
  const isLegacyBlock = ['HERO', 'FEATURES', 'CONTACT'].includes(blockType);
  
  if (isLegacyBlock) {
    // Legacy blocks only receive data prop
    return <BlockComponent data={data} />;
  }

  // New enhanced blocks receive all props
  return <BlockComponent {...blockProps} />;
}
