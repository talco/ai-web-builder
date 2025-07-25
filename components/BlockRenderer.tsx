import React from "react";
import dynamic from "next/dynamic";
import { SectionMeta, Project } from "@core/siteModel";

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

// Import new Layout block
const Layout = dynamic(() => import("./blocks/Layout"));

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
  
  // Layout system
  LAYOUT: Layout,
};

interface BlockRendererProps {
  section: SectionMeta;
  theme?: any; // Global theme from project
  project?: Project; // Full project data for Layout blocks
  onAddBlock?: (cellId: string) => void; // For Layout blocks
  onSelectBlock?: (blockId: string) => void; // For Layout blocks
  selectedBlockId?: string; // For Layout blocks
}

export function BlockRenderer({ 
  section, 
  theme, 
  project, 
  onAddBlock, 
  onSelectBlock, 
  selectedBlockId 
}: BlockRendererProps) {
  const { blockType, variant = "light", colorOverrides = {}, data } = section;
  
  const BlockComponent = blockMap[blockType];
  
  if (!BlockComponent) {
    console.warn(`Block type "${blockType}" not found`);
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-lg m-4">
        <div className="text-center">
          <p className="text-red-700 font-medium mb-2">
            ⚠️ Block type &ldquo;{blockType}&rdquo; not implemented yet
          </p>
          <p className="text-red-600 text-sm">
            This block type needs to be created in the blocks folder
          </p>
        </div>
      </div>
    );
  }

  // Special handling for Layout blocks that need project context
  if (blockType === 'LAYOUT') {
    return (
      <BlockComponent
        data={data}
        variant={variant}
        colorOverrides={colorOverrides}
        theme={theme}
        project={project}
        onAddBlock={onAddBlock}
        onSelectBlock={onSelectBlock}
        selectedBlockId={selectedBlockId}
      />
    );
  }

  // Standard block rendering
  return (
    <BlockComponent
      data={data}
      variant={variant}
      colorOverrides={colorOverrides}
      theme={theme}
    />
  );
}
