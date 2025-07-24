"use client";
import React from 'react';
import { Project, SectionMeta } from '@core/siteModel';
import { BlockRenderer } from '@/components/BlockRenderer';

interface DirectPreviewProps {
  project: Project;
  selectedSectionId: string | null;
  onSectionSelect: (sectionId: string) => void;
  onSectionEdit: (sectionId: string) => void;
}

interface SelectableBlockProps {
  section: SectionMeta;
  isSelected: boolean;
  onClick: (sectionId: string) => void;
  onDoubleClick: (sectionId: string) => void;
  project: Project;
}

function SelectableBlock({ section, isSelected, onClick, onDoubleClick, project }: SelectableBlockProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick(section.id);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDoubleClick(section.id);
  };

  return (
    <div
      className={`
        relative group cursor-pointer transition-all duration-200
        ${isSelected 
          ? 'ring-2 ring-blue-500 ring-offset-2 bg-blue-50/20' 
          : 'hover:ring-1 hover:ring-blue-300 hover:ring-offset-1 hover:bg-blue-50/10'
        }
      `}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      data-section-id={section.id}
    >
      {/* Selection Overlay */}
      {isSelected && (
        <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-md z-10 shadow-md">
          {section.blockType.replace('_', ' ')}
        </div>
      )}
      
      {/* Hover Overlay */}
      <div className={`
        absolute inset-0 bg-blue-100 opacity-0 transition-opacity duration-200 pointer-events-none
        ${!isSelected ? 'group-hover:opacity-5' : ''}
      `} />
      
      {/* Block Content */}
      <div className="relative">
        <BlockRenderer section={section} theme={project.theme} />
      </div>
    </div>
  );
}

export function DirectPreview({ 
  project, 
  selectedSectionId, 
  onSectionSelect, 
  onSectionEdit 
}: DirectPreviewProps) {
  const home = project.sitemap[0];
  
  if (!home || !home.sections) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <div className="text-4xl text-gray-400 mb-4">🏗️</div>
          <p className="text-gray-600">No content to preview</p>
          <p className="text-sm text-gray-500 mt-2">Start building by chatting with the AI</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-full bg-white overflow-y-auto"
      onClick={() => onSectionSelect('')}
      style={{
        // Scope styles to prevent conflicts
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {home.sections.map((section) => (
        <SelectableBlock
          key={section.id}
          section={section}
          isSelected={selectedSectionId === section.id}
          onClick={onSectionSelect}
          onDoubleClick={onSectionEdit}
          project={project}
        />
      ))}
      
      {/* Click-away area at bottom */}
      <div className="h-20 bg-gray-50/30" onClick={() => onSectionSelect('')}>
        <div className="text-center pt-8 text-sm text-gray-400">
          Click here to deselect sections
        </div>
      </div>
    </div>
  );
} 