"use client";
import React from 'react';
import { Project } from '@core/siteModel';
import { BlockRenderer } from '@/components/BlockRenderer';

interface DirectPreviewProps {
  project: Project;
  currentPageId?: string;
  selectedSectionId: string | null;
  onSectionSelect: (sectionId: string) => void;
  onSectionEdit: (sectionId: string) => void;
  onAddBlock?: (layoutId?: string, cellId?: string) => void; // New prop for adding blocks to layout cells
}

export function DirectPreview({
  project,
  currentPageId,
  selectedSectionId,
  onSectionSelect,
  onSectionEdit,
  onAddBlock
}: DirectPreviewProps) {
  // Render the page selected in the editor, falling back to the first page
  const currentPage =
    project.sitemap.find(page => page.id === currentPageId) ?? project.sitemap[0];
  
  if (!currentPage) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500">No pages found in project</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="min-h-full">
        {currentPage.sections.map((section, index) => (
          <div
            key={section.id}
            className={`
              relative group
              ${selectedSectionId === section.id ? 'ring-2 ring-blue-500 ring-offset-2' : ''}
              hover:ring-1 hover:ring-blue-300 hover:ring-offset-1
              transition-all duration-200
              cursor-pointer
            `}
            onClick={(e) => {
              e.stopPropagation();
              onSectionSelect(section.id);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onSectionEdit(section.id);
            }}
          >
            {/* Selection overlay */}
            {selectedSectionId === section.id && (
              <div className="absolute top-2 left-2 z-10 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">
                {section.blockType.replace('_', ' ')} Selected
              </div>
            )}
            
            <BlockRenderer 
              section={section} 
              project={project}
              theme={project.theme}
              onAddBlock={onAddBlock}
              onSelectBlock={onSectionSelect}
              selectedBlockId={selectedSectionId || undefined}
            />
          </div>
        ))}
        
        {/* Empty state */}
        {currentPage.sections.length === 0 && (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center">
              <p className="text-gray-500 mb-4">No sections in this page yet</p>
              <p className="text-sm text-gray-400">Add blocks to start building your website</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 