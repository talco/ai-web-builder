"use client";
import React from 'react';
import { LayoutData, SectionMeta, Project } from '@core/siteModel';
import { BlockRenderer } from '@/components/BlockRenderer';
import { Button } from "@core/components/ui/button";
import { Card } from "@core/components/ui/card";
import { Plus } from "lucide-react";

interface LayoutProps {
  data: LayoutData;
  variant?: string;
  colorOverrides?: Record<string, string>;
  theme?: any;
  project: Project;
  onAddBlock?: (cellId: string) => void;
  onSelectBlock?: (blockId: string) => void;
  selectedBlockId?: string;
}

export default function Layout({ 
  data, 
  variant = "light", 
  colorOverrides = {},
  theme,
  project,
  onAddBlock,
  onSelectBlock,
  selectedBlockId
}: LayoutProps) {
  const { cells, columns, gap, responsive, alignment, minHeight, background } = data;

  const gapClasses = {
    none: 'gap-0',
    small: 'gap-2',
    medium: 'gap-4',
    large: 'gap-8'
  };

  const alignmentClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };

  const paddingClasses = {
    none: 'p-0',
    small: 'p-2',
    medium: 'p-4',
    large: 'p-8'
  };

  // Generate background styles
  const getBackgroundStyle = () => {
    if (!background || background.type === 'none') return {};
    
    switch (background.type) {
      case 'color':
        return { backgroundColor: background.value };
      case 'gradient':
        return { backgroundImage: background.value };
      case 'image':
        return { 
          backgroundImage: `url(${background.value})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        };
      default:
        return {};
    }
  };

  return (
    <div 
      className={`
        grid 
        grid-cols-1 
        md:grid-cols-${Math.min(responsive.tablet, 12)} 
        lg:grid-cols-${Math.min(responsive.desktop, 12)}
        ${gapClasses[gap]}
        ${alignmentClasses[alignment]}
        w-full
        relative
      `}
      style={{ 
        minHeight: minHeight || 'auto',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        ...getBackgroundStyle()
      }}
    >
      {/* Background overlay if needed */}
      {background?.overlay && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: background.overlay.color,
            opacity: background.overlay.opacity / 100
          }}
        />
      )}

      {cells.map((cell) => (
        <div
          key={cell.id}
          className={`
            col-span-1
            lg:col-span-${Math.min(cell.width, 12)}
            flex flex-col
            relative
            ${paddingClasses[cell.padding || 'medium']}
          `}
          style={cell.background ? {
            backgroundColor: cell.background.type === 'color' ? cell.background.value : undefined,
            backgroundImage: cell.background.type === 'gradient' ? cell.background.value : 
                           cell.background.type === 'image' ? `url(${cell.background.value})` : undefined,
            backgroundSize: cell.background.type === 'image' ? 'cover' : undefined,
            backgroundPosition: cell.background.type === 'image' ? 'center' : undefined
          } : {}}
        >
          {/* Cell Content */}
          {cell.blocks.length > 0 ? (
            <div className="space-y-4 relative z-10">
              {cell.blocks
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((block) => (
                  <div
                    key={block.id}
                    className={`
                      ${selectedBlockId === block.id ? 'ring-2 ring-primary ring-offset-2' : ''}
                      cursor-pointer transition-all duration-200 hover:shadow-md
                    `}
                    onClick={() => onSelectBlock?.(block.id)}
                  >
                    <BlockRenderer 
                      section={block} 
                      project={project}
                      theme={theme}
                    />
                  </div>
                ))}
            </div>
          ) : (
            // Empty Cell - Add Block CTA
            <Card className="p-8 border-dashed border-2 border-muted-foreground/20 hover:border-primary/50 transition-colors relative z-10">
              <div className="text-center">
                <div className="text-muted-foreground mb-4">
                  <Plus className="h-8 w-8 mx-auto" />
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  This cell is empty
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onAddBlock?.(cell.id)}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Block
                </Button>
              </div>
            </Card>
          )}
        </div>
      ))}
    </div>
  );
} 