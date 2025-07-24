"use client";
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Project, SectionMeta } from '@core/siteModel';
import { BlockRenderer } from '@/components/BlockRenderer';

interface ShadowDOMPreviewProps {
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
      className={`relative group cursor-pointer transition-all duration-200 ${
        isSelected 
          ? 'ring-2 ring-blue-500 ring-offset-2' 
          : 'hover:ring-1 hover:ring-blue-300 hover:ring-offset-1'
      }`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      data-section-id={section.id}
    >
      {/* Selection Overlay */}
      {isSelected && (
        <div className="absolute top-0 left-0 bg-blue-500 text-white text-xs px-2 py-1 rounded-br z-10">
          {section.blockType.replace('_', ' ')}
        </div>
      )}
      
      {/* Hover Overlay */}
      <div className={`absolute inset-0 bg-blue-100 opacity-0 transition-opacity duration-200 ${
        !isSelected ? 'group-hover:opacity-10' : ''
      }`} />
      
      {/* Block Content */}
      <BlockRenderer section={section} project={project} />
    </div>
  );
}

function PreviewContent({ 
  project, 
  selectedSectionId, 
  onSectionSelect, 
  onSectionEdit 
}: ShadowDOMPreviewProps) {
  const home = project.sitemap[0];
  
  if (!home || !home.sections) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <div className="text-gray-400 mb-2">⚠️</div>
          <p className="text-gray-600">No content to preview</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-white" onClick={() => onSectionSelect('')}>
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
    </div>
  );
}

export function ShadowDOMPreview({ 
  project, 
  selectedSectionId, 
  onSectionSelect, 
  onSectionEdit 
}: ShadowDOMPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const shadowRootRef = useRef<ShadowRoot | null>(null);
  const reactRootRef = useRef<Root | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize Shadow DOM
  useEffect(() => {
    if (!hostRef.current) return;

    try {
      // Create Shadow DOM
      const shadowRoot = hostRef.current.attachShadow({ mode: 'open' });
      shadowRootRef.current = shadowRoot;

      // Create container for React content
      const container = document.createElement('div');
      container.style.cssText = `
        width: 100%;
        height: 100%;
        overflow-y: auto;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;
      
      // Add Tailwind CSS to Shadow DOM
      const tailwindLink = document.createElement('link');
      tailwindLink.rel = 'stylesheet';
      tailwindLink.href = 'https://cdn.tailwindcss.com';
      
      // Add custom styles for isolation
      const customStyles = document.createElement('style');
      customStyles.textContent = `
        /* Reset styles for isolation */
        * {
          box-sizing: border-box;
        }
        
        /* Ensure proper base styling */
        :host {
          all: initial;
          contain: layout style paint;
        }
        
        /* Selection styles */
        .selected {
          outline: 2px solid #3b82f6 !important;
          outline-offset: 2px !important;
        }
        
        .selectable:hover {
          outline: 1px solid #93c5fd !important;
          outline-offset: 1px !important;
        }
        
        /* Prevent text selection during dragging */
        .selecting {
          user-select: none;
        }
        
        /* Custom scrollbar for better UX */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `;

      shadowRoot.appendChild(customStyles);
      shadowRoot.appendChild(tailwindLink);
      shadowRoot.appendChild(container);

      // Wait for Tailwind to load, then create React root
      tailwindLink.onload = () => {
        const reactRoot = createRoot(container);
        reactRootRef.current = reactRoot;
        setIsReady(true);
      };

      // Fallback if onload doesn't fire
      setTimeout(() => {
        if (!reactRootRef.current) {
          const reactRoot = createRoot(container);
          reactRootRef.current = reactRoot;
          setIsReady(true);
        }
      }, 1000);

    } catch (error) {
      console.error('Failed to create Shadow DOM:', error);
      setIsReady(true); // Fall back to regular rendering
    }

    return () => {
      if (reactRootRef.current) {
        try {
          reactRootRef.current.unmount();
        } catch (error) {
          console.warn('Error unmounting React root:', error);
        }
      }
    };
  }, []);

  // Render React content in Shadow DOM
  useEffect(() => {
    if (!isReady || !reactRootRef.current) return;

    try {
      reactRootRef.current.render(
        <PreviewContent
          project={project}
          selectedSectionId={selectedSectionId}
          onSectionSelect={onSectionSelect}
          onSectionEdit={onSectionEdit}
        />
      );
    } catch (error) {
      console.error('Error rendering in Shadow DOM:', error);
    }
  }, [isReady, project, selectedSectionId, onSectionSelect, onSectionEdit]);

  // Fallback rendering if Shadow DOM fails
  if (!shadowRootRef.current && isReady) {
    return (
      <div className="h-full border-2 border-dashed border-yellow-300 bg-yellow-50 p-4">
        <div className="text-center text-yellow-700">
          <div className="mb-2">⚠️ Shadow DOM not supported</div>
          <div className="text-sm">Falling back to regular preview...</div>
        </div>
        <div className="mt-4">
          <PreviewContent
            project={project}
            selectedSectionId={selectedSectionId}
            onSectionSelect={onSectionSelect}
            onSectionEdit={onSectionEdit}
          />
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={hostRef} 
      className="w-full h-full bg-white"
      style={{ minHeight: '100%' }}
    />
  );
} 