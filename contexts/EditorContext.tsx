"use client";
import React, { createContext, useContext, useState, useCallback } from 'react';
import { SectionMeta, Project } from '@core/siteModel';

interface EditorContextType {
  selectedSectionId: string | null;
  selectedSection: SectionMeta | null;
  project: Project;
  isPropertyEditorOpen: boolean;
  
  // Actions
  selectSection: (sectionId: string) => void;
  updateSection: (sectionId: string, newData: any) => void;
  updateProject: (newProject: Project) => void;
  openPropertyEditor: () => void;
  closePropertyEditor: () => void;
  
  // Chat context helpers
  getContextForChat: () => string;
  getSectionSummary: (section: SectionMeta) => string;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

interface EditorProviderProps {
  children: React.ReactNode;
  initialProject: Project;
  onProjectUpdate: (project: Project) => void;
}

export function EditorProvider({ children, initialProject, onProjectUpdate }: EditorProviderProps) {
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [project, setProject] = useState<Project>(initialProject);
  const [isPropertyEditorOpen, setIsPropertyEditorOpen] = useState(false);

  // Find the currently selected section
  const selectedSection = React.useMemo(() => {
    if (!selectedSectionId) return null;
    
    for (const page of project.sitemap) {
      const section = page.sections.find(s => s.id === selectedSectionId);
      if (section) return section;
    }
    return null;
  }, [selectedSectionId, project]);

  const selectSection = useCallback((sectionId: string) => {
    console.log(`🎯 [EditorContext] Section selected: ${sectionId}`);
    setSelectedSectionId(sectionId || null);
    
    // Auto-open property editor if section is selected
    if (sectionId) {
      setIsPropertyEditorOpen(true);
    }
  }, []);

  const updateSection = useCallback((sectionId: string, newData: any) => {
    console.log(`✏️ [EditorContext] Updating section ${sectionId}:`, newData);
    
    const updatedProject = { ...project };
    let sectionFound = false;

    // Find and update the section
    for (let i = 0; i < updatedProject.sitemap.length; i++) {
      const page = updatedProject.sitemap[i];
      const sectionIndex = page.sections.findIndex(s => s.id === sectionId);
      
      if (sectionIndex !== -1) {
        updatedProject.sitemap[i] = {
          ...page,
          sections: page.sections.map((section, idx) => 
            idx === sectionIndex 
              ? { ...section, data: newData }
              : section
          )
        };
        sectionFound = true;
        break;
      }
    }

    if (sectionFound) {
      setProject(updatedProject);
      onProjectUpdate(updatedProject);
      console.log(`✅ [EditorContext] Section ${sectionId} updated successfully`);
    } else {
      console.warn(`⚠️ [EditorContext] Section ${sectionId} not found for update`);
    }
  }, [project, onProjectUpdate]);

  const updateProject = useCallback((newProject: Project) => {
    console.log(`🔄 [EditorContext] Project updated:`, newProject.title);
    setProject(newProject);
    onProjectUpdate(newProject);
  }, [onProjectUpdate]);

  const openPropertyEditor = useCallback(() => {
    setIsPropertyEditorOpen(true);
  }, []);

  const closePropertyEditor = useCallback(() => {
    setIsPropertyEditorOpen(false);
  }, []);

  const getSectionSummary = useCallback((section: SectionMeta): string => {
    const blockType = section.blockType.replace('_', ' ').toLowerCase();
    const data = section.data;
    
    let summary = `${blockType} section`;
    
    // Add specific details based on block type
    if (data.title) {
      summary += ` titled "${data.title}"`;
    }
    if (data.headline) {
      summary += ` with headline "${data.headline}"`;
    }
    if (data.description) {
      summary += ` and description "${data.description.substring(0, 100)}${data.description.length > 100 ? '...' : ''}"`;
    }
    
    // Add variant info
    if (section.variant && section.variant !== 'default') {
      summary += ` (${section.variant} variant)`;
    }
    
    return summary;
  }, []);

  const getContextForChat = useCallback((): string => {
    if (!selectedSection) {
      return `Currently viewing the website overview. The site has ${project.sitemap[0]?.sections?.length || 0} sections: ${
        project.sitemap[0]?.sections?.map(s => s.blockType.replace('_', ' ')).join(', ') || 'none'
      }.`;
    }

    const summary = getSectionSummary(selectedSection);
    const sectionData = JSON.stringify(selectedSection.data, null, 2);
    
    return `Currently editing: ${summary}

Section details:
- ID: ${selectedSection.id}
- Block Type: ${selectedSection.blockType}
- Variant: ${selectedSection.variant || 'default'}

Current data:
\`\`\`json
${sectionData}
\`\`\`

Please provide suggestions or help with editing this section. You can suggest changes to text, layout, styling, or any other properties.`;
  }, [selectedSection, project, getSectionSummary]);

  const value: EditorContextType = {
    selectedSectionId,
    selectedSection,
    project,
    isPropertyEditorOpen,
    selectSection,
    updateSection,
    updateProject,
    openPropertyEditor,
    closePropertyEditor,
    getContextForChat,
    getSectionSummary,
  };

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor(): EditorContextType {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
} 