"use client";
import React, { createContext, useContext, useState, useCallback } from 'react';
import { SectionMeta, Project, PageMeta, NavigationItem, LayoutData, LayoutCell } from '@core/siteModel';
import { uid } from '@core/id';

interface EditorContextType {
  selectedSectionId: string | null;
  selectedSection: SectionMeta | null;
  project: Project;
  isPropertyEditorOpen: boolean;
  
  // Page management
  currentPageId: string;
  currentPage: PageMeta | null;
  
  // Actions
  selectSection: (sectionId: string) => void;
  updateSection: (sectionId: string, newData: any) => void;
  updateProject: (newProject: Project) => void;
  openPropertyEditor: () => void;
  closePropertyEditor: () => void;
  
  // Page management actions
  selectPage: (pageId: string) => void;
  addPage: (page: PageMeta) => void;
  updatePage: (page: PageMeta) => void;
  deletePage: (pageId: string) => void;
  reorderPages: (oldIndex: number, newIndex: number) => void;
  
  // Block management actions
  addBlock: (blockType: string, targetPageId?: string, layoutId?: string, cellId?: string) => void;
  deleteBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  reorderBlocks: (pageId: string, oldIndex: number, newIndex: number) => void;
  
  // Layout management
  addBlockToCell: (layoutId: string, cellId: string, blockType: string) => void;
  
  // Navigation management
  updateNavigation: (navigation: NavigationItem[]) => void;
  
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
  const [currentPageId, setCurrentPageId] = useState(initialProject.sitemap[0]?.id || '');

  // Find the currently selected section
  const selectedSection = React.useMemo(() => {
    if (!selectedSectionId) return null;
    
    for (const page of project.sitemap) {
      const section = page.sections.find(s => s.id === selectedSectionId);
      if (section) return section;
      
      // Check within layout cells
      for (const section of page.sections) {
        if (section.blockType === 'LAYOUT' && section.data?.cells) {
          for (const cell of section.data.cells) {
            const nestedSection = cell.blocks?.find((s: SectionMeta) => s.id === selectedSectionId);
            if (nestedSection) return nestedSection;
          }
        }
      }
    }
    return null;
  }, [selectedSectionId, project]);

  // Find current page
  const currentPage = React.useMemo(() => {
    return project.sitemap.find(page => page.id === currentPageId) || null;
  }, [currentPageId, project]);

  const selectSection = useCallback((sectionId: string) => {
    console.log(`🎯 [EditorContext] Section selected: ${sectionId}`);
    setSelectedSectionId(sectionId || null);
    
    if (sectionId) {
      setIsPropertyEditorOpen(true);
    }
  }, []);

  const updateSection = useCallback((sectionId: string, newData: any) => {
    console.log(`📝 [EditorContext] Updating section ${sectionId}:`, newData);
    
    const updatedProject = structuredClone(project);
    let sectionUpdated = false;

    for (const page of updatedProject.sitemap) {
      // Check top-level sections
      const sectionIndex = page.sections.findIndex(s => s.id === sectionId);
      if (sectionIndex !== -1) {
        page.sections[sectionIndex] = {
          ...page.sections[sectionIndex],
          data: newData
        };
        sectionUpdated = true;
        break;
      }

      // Check nested sections in layout cells
      for (const section of page.sections) {
        if (section.blockType === 'LAYOUT' && section.data?.cells) {
          for (const cell of section.data.cells) {
            const nestedIndex = cell.blocks?.findIndex((s: SectionMeta) => s.id === sectionId);
            if (nestedIndex !== -1) {
              cell.blocks[nestedIndex] = {
                ...cell.blocks[nestedIndex],
                data: newData
              };
              sectionUpdated = true;
              break;
            }
          }
          if (sectionUpdated) break;
        }
      }
      if (sectionUpdated) break;
    }

    if (sectionUpdated) {
      setProject(updatedProject);
      onProjectUpdate(updatedProject);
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

  // Page management functions
  const selectPage = useCallback((pageId: string) => {
    console.log(`📄 [EditorContext] Page selected: ${pageId}`);
    setCurrentPageId(pageId);
    setSelectedSectionId(null); // Clear section selection when changing pages
    setIsPropertyEditorOpen(false);
  }, []);

  const addPage = useCallback((page: PageMeta) => {
    console.log(`➕ [EditorContext] Adding page: ${page.title}`);
    const updatedProject = {
      ...project,
      sitemap: [...project.sitemap, page]
    };
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
    setCurrentPageId(page.id); // Switch to new page
  }, [project, onProjectUpdate]);

  const updatePage = useCallback((updatedPage: PageMeta) => {
    console.log(`📝 [EditorContext] Updating page: ${updatedPage.title}`);
    const updatedProject = {
      ...project,
      sitemap: project.sitemap.map(page => 
        page.id === updatedPage.id ? updatedPage : page
      )
    };
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate]);

  const deletePage = useCallback((pageId: string) => {
    console.log(`🗑️ [EditorContext] Deleting page: ${pageId}`);
    const pageToDelete = project.sitemap.find(p => p.id === pageId);
    if (pageToDelete?.isHomePage) {
      console.warn('Cannot delete home page');
      return;
    }

    const updatedProject = {
      ...project,
      sitemap: project.sitemap.filter(page => page.id !== pageId)
    };

    // If we're deleting the current page, switch to home page
    if (currentPageId === pageId) {
      const homePage = updatedProject.sitemap.find(p => p.isHomePage);
      setCurrentPageId(homePage?.id || updatedProject.sitemap[0]?.id || '');
    }

    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate, currentPageId]);

  const reorderPages = useCallback((oldIndex: number, newIndex: number) => {
    console.log(`🔄 [EditorContext] Reordering pages: ${oldIndex} -> ${newIndex}`);
    const updatedSitemap = project.sitemap.map(page => ({ ...page }));
    const [movedPage] = updatedSitemap.splice(oldIndex, 1);
    updatedSitemap.splice(newIndex, 0, movedPage);

    // Update order property
    updatedSitemap.forEach((page, index) => {
      page.order = index;
    });

    const updatedProject = {
      ...project,
      sitemap: updatedSitemap
    };
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate]);

  // Block management functions
  const getDefaultBlockData = useCallback((blockType: string): any => {
    switch (blockType) {
      case 'LAYOUT':
        return {
          cells: [
            { id: uid(), blocks: [], width: 6, padding: 'medium' },
            { id: uid(), blocks: [], width: 6, padding: 'medium' }
          ],
          columns: 2,
          gap: 'medium',
          responsive: { mobile: 1, tablet: 2, desktop: 2 },
          alignment: 'stretch'
        } as LayoutData;
      
      case 'HERO_WITH_IMAGE':
        return {
          headline: "New Hero Section",
          subheadline: "Add your compelling message here",
          ctaLabel: "Get Started",
          ctaHref: "#",
          image: {
            type: 'stock',
            url: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop",
            alt: "Hero image"
          },
          layout: "image-right"
        };
      
      case 'SERVICES_WITH_ICONS':
        return {
          title: "Our Services",
          description: "What we offer to help you succeed",
          layout: 'grid',
          services: [
            {
              title: "Service 1",
              description: "Description of your first service",
              icon: { type: 'emoji', src: '🚀', alt: 'Service icon' }
            },
            {
              title: "Service 2", 
              description: "Description of your second service",
              icon: { type: 'emoji', src: '⭐', alt: 'Service icon' }
            }
          ]
        };
      
      default:
        return {};
    }
  }, []);

  const addBlock = useCallback((blockType: string, targetPageId?: string, layoutId?: string, cellId?: string) => {
    console.log(`➕ [EditorContext] Adding block: ${blockType} to page: ${targetPageId || currentPageId}`);
    
    const newBlock: SectionMeta = {
      id: uid(),
      blockType: blockType as any,
      variant: "light",
      data: getDefaultBlockData(blockType),
      parentLayoutId: layoutId,
      cellId: cellId,
      order: 0
    };

    const pageId = targetPageId || currentPageId;
    const updatedProject = structuredClone(project);
    const page = updatedProject.sitemap.find(p => p.id === pageId);
    
    if (!page) return;

    if (layoutId && cellId) {
      // Adding to a layout cell
      const layoutBlock = page.sections.find(s => s.id === layoutId);
      if (layoutBlock && layoutBlock.blockType === 'LAYOUT') {
        const cell = layoutBlock.data.cells.find((c: LayoutCell) => c.id === cellId);
        if (cell) {
          newBlock.order = cell.blocks.length;
          cell.blocks.push(newBlock);
        }
      }
    } else {
      // Adding to main page
      newBlock.order = page.sections.length;
      page.sections.push(newBlock);
    }
    
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
    setSelectedSectionId(newBlock.id);
    setIsPropertyEditorOpen(true);
  }, [project, onProjectUpdate, currentPageId, getDefaultBlockData]);

  const deleteBlock = useCallback((blockId: string) => {
    console.log(`🗑️ [EditorContext] Deleting block: ${blockId}`);
    const updatedProject = structuredClone(project);
    let blockDeleted = false;

    for (const page of updatedProject.sitemap) {
      // Check top-level sections
      const sectionIndex = page.sections.findIndex(s => s.id === blockId);
      if (sectionIndex !== -1) {
        page.sections.splice(sectionIndex, 1);
        blockDeleted = true;
        break;
      }

      // Check nested sections in layout cells
      for (const section of page.sections) {
        if (section.blockType === 'LAYOUT' && section.data?.cells) {
          for (const cell of section.data.cells) {
            const nestedIndex = cell.blocks?.findIndex((s: SectionMeta) => s.id === blockId);
            if (nestedIndex !== -1) {
              cell.blocks.splice(nestedIndex, 1);
              blockDeleted = true;
              break;
            }
          }
          if (blockDeleted) break;
        }
      }
      if (blockDeleted) break;
    }

    if (blockDeleted) {
      if (selectedSectionId === blockId) {
        setSelectedSectionId(null);
        setIsPropertyEditorOpen(false);
      }
      setProject(updatedProject);
      onProjectUpdate(updatedProject);
    }
  }, [project, onProjectUpdate, selectedSectionId]);

  const findSectionById = useCallback((blockId: string): SectionMeta | null => {
    for (const page of project.sitemap) {
      const direct = page.sections.find(s => s.id === blockId);
      if (direct) return direct;
      for (const section of page.sections) {
        if (section.blockType === 'LAYOUT' && section.data?.cells) {
          for (const cell of section.data.cells) {
            const nested = cell.blocks?.find((s: SectionMeta) => s.id === blockId);
            if (nested) return nested;
          }
        }
      }
    }
    return null;
  }, [project]);

  const duplicateBlock = useCallback((blockId: string) => {
    console.log(`🔄 [EditorContext] Duplicating block: ${blockId}`);
    const sectionToDuplicate = findSectionById(blockId) ?? selectedSection;
    if (!sectionToDuplicate) return;

    const newBlock: SectionMeta = {
      ...sectionToDuplicate,
      id: uid(),
      data: structuredClone(sectionToDuplicate.data)
    };

    const updatedProject = structuredClone(project);
    const page = updatedProject.sitemap.find(p => p.id === currentPageId);
    if (!page) return;

    if (sectionToDuplicate.parentLayoutId && sectionToDuplicate.cellId) {
      // Duplicating within a layout cell
      const layoutBlock = page.sections.find(s => s.id === sectionToDuplicate.parentLayoutId);
      if (layoutBlock && layoutBlock.blockType === 'LAYOUT') {
        const cell = layoutBlock.data.cells.find((c: LayoutCell) => c.id === sectionToDuplicate.cellId);
        if (cell) {
          cell.blocks.push(newBlock);
        }
      }
    } else {
      // Duplicating on main page
      page.sections.push(newBlock);
    }

    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate, currentPageId, selectedSection, findSectionById]);

  const reorderBlocks = useCallback((pageId: string, oldIndex: number, newIndex: number) => {
    console.log(`🔄 [EditorContext] Reordering blocks on page ${pageId}: ${oldIndex} -> ${newIndex}`);
    const updatedProject = structuredClone(project);
    const page = updatedProject.sitemap.find(p => p.id === pageId);
    
    if (!page) return;

    const sections = [...page.sections];
    const [movedSection] = sections.splice(oldIndex, 1);
    sections.splice(newIndex, 0, movedSection);

    // Update order property
    sections.forEach((section, index) => {
      section.order = index;
    });

    page.sections = sections;
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate]);

  const addBlockToCell = useCallback((layoutId: string, cellId: string, blockType: string) => {
    console.log(`➕ [EditorContext] Adding block ${blockType} to layout ${layoutId}, cell ${cellId}`);
    addBlock(blockType, currentPageId, layoutId, cellId);
  }, [addBlock, currentPageId]);

  const updateNavigation = useCallback((navigation: NavigationItem[]) => {
    console.log(`🧭 [EditorContext] Updating navigation`);
    const updatedProject = {
      ...project,
      navigation: {
        ...project.navigation,
        items: navigation
      }
    };
    setProject(updatedProject);
    onProjectUpdate(updatedProject);
  }, [project, onProjectUpdate]);

  // Chat context helpers
  const getContextForChat = useCallback(() => {
    const currentPageInfo = currentPage ? `Current page: "${currentPage.title}" (${currentPage.slug})` : '';
    const selectedSectionInfo = selectedSection ? 
      `Selected section: ${selectedSection.blockType} - ${getSectionSummary(selectedSection)}` : 
      'No section selected';
    
    const pageStructure = project.sitemap.map(page => 
      `- ${page.title} (${page.sections.length} sections)`
    ).join('\n');

    return `Website: "${project.title}"
${currentPageInfo}
${selectedSectionInfo}

Site structure:
${pageStructure}

Brand voice: ${project.brandVoice}`;
  }, [currentPage, selectedSection, project]);

  const getSectionSummary = useCallback((section: SectionMeta) => {
    const data = section.data;
    switch (section.blockType) {
      case 'HERO':
      case 'HERO_WITH_IMAGE':
        return `"${data.headline || 'No headline'}"`;
      case 'SERVICES_WITH_ICONS':
        return `${data.services?.length || 0} services: "${data.title || 'Untitled'}"`;
      case 'TEAM':
        return `${data.members?.length || 0} team members: "${data.title || 'Untitled'}"`;
      case 'LAYOUT':
        return `${data.columns || 2} columns, ${data.cells?.reduce((acc: number, cell: any) => acc + (cell.blocks?.length || 0), 0) || 0} nested blocks`;
      default:
        return `${section.blockType} section`;
    }
  }, []);

  const value: EditorContextType = {
    selectedSectionId,
    selectedSection,
    project,
    isPropertyEditorOpen,
    currentPageId,
    currentPage,
    
    // Basic actions
    selectSection,
    updateSection,
    updateProject,
    openPropertyEditor,
    closePropertyEditor,
    
    // Page management
    selectPage,
    addPage,
    updatePage,
    deletePage,
    reorderPages,
    
    // Block management
    addBlock,
    deleteBlock,
    duplicateBlock,
    reorderBlocks,
    addBlockToCell,
    
    // Navigation
    updateNavigation,
    
    // Chat helpers
    getContextForChat,
    getSectionSummary,
  };

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (context === undefined) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
} 