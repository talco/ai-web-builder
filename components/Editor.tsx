// components/Editor.tsx
"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Project } from "@core/siteModel";
import { useOptionalAuth } from "@/contexts/AuthContext";
import { saveProject, getAccessToken } from "@/lib/projectStore";
import { EditorProvider, useEditor } from "@/contexts/EditorContext";
import { PropertyEditor } from "@/components/PropertyEditor";
import { DirectPreview } from "@/components/DirectPreview";
import { BlockLibrary } from "@/components/modern/BlockLibrary";
import { PageManager } from "@/components/modern/PageManager";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { Button } from "@core/components/ui/button";
import { Badge } from "@core/components/ui/badge";
import { ScrollArea } from "@core/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@core/components/ui/tabs";
import { Textarea } from "@core/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@core/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@core/components/ui/tooltip";
import { 
  Plus, 
  Layout,
  Code, 
  MessageSquare,
  Layers3,
  Globe,
  Copy,
  Check,
  Sparkles
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface EditorProps {
  initial: Project;
  initialPrompt?: string;
}

// Function to generate preview ID and store data in sessionStorage
function generatePreviewId(jsonText: string, lastPreviewIdRef: React.MutableRefObject<string | null>): string {
  // Prevent rapid generation - only generate new ID if enough time has passed
  const now = Date.now();
  const lastTimestamp = lastPreviewIdRef.current ? parseInt(lastPreviewIdRef.current.split('-')[1]) : 0;
  
  if (now - lastTimestamp < 1000) { // Debounce for 1 second
    console.log(`⏸️ [generatePreviewId] Debouncing - reusing last preview ID`);
    return lastPreviewIdRef.current || `preview-${now}-fallback`;
  }
  
  const previewId = `preview-${now}-${Math.random().toString(36).substr(2, 9)}`;
  lastPreviewIdRef.current = previewId;
  
  console.log(`🔗 [generatePreviewId] Generated new preview ID: ${previewId}`);
  console.log(`   - JSON length: ${jsonText.length} characters`);
  
  if (typeof window !== 'undefined') {
    // Clean up old preview data (keep only last 5)
    const keys = Object.keys(sessionStorage).filter(key => key.startsWith('preview-'));
    if (keys.length > 5) {
      const toDelete = keys.sort().slice(0, keys.length - 5);
      console.log(`🧹 [generatePreviewId] Cleaning up ${toDelete.length} old preview(s)`);
      toDelete.forEach(key => {
        sessionStorage.removeItem(key);
      });
    }
    sessionStorage.setItem(previewId, jsonText);
    console.log(`💾 [generatePreviewId] Stored data in sessionStorage`);
  }
  
  return previewId;
}

type SidebarPanel = 'chat' | 'pages' | 'json' | null;

function ModernEditorContent({ initialPrompt }: { initialPrompt?: string }) {
  const { 
    selectedSectionId, 
    selectedSection, 
    project, 
    isPropertyEditorOpen,
    currentPageId,
    currentPage,
    selectSection,
    updateSection,
    updateProject,
    closePropertyEditor,
    getContextForChat,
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
    updateNavigation
  } = useEditor();

  const [activeSidebarPanel, setActiveSidebarPanel] = useState<SidebarPanel>(null);
  const [showBlockLibrary, setShowBlockLibrary] = useState(false);
  const [blockLibraryTarget, setBlockLibraryTarget] = useState<{layoutId?: string, cellId?: string}>({});
  
  // Chat state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant",
      content: initialPrompt ? 
        `I see you want to create: "${initialPrompt}". I'm ready to help you build and customize your website. What would you like to work on first?` :
        "Hello! I'm your AI assistant. I can help you build and customize your website. What would you like to work on?",
      timestamp: new Date(),
    },
  ]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // JSON state
  const [jsonText, setJsonText] = useState(JSON.stringify(project, null, 2));
  const [jsonCopied, setJsonCopied] = useState(false);
  const lastPreviewIdRef = useRef<string | null>(null);

  // Update JSON when project changes
  useEffect(() => {
    const newJsonText = JSON.stringify(project, null, 2);
    setJsonText(newJsonText);
    
    // Visual feedback for changes
    const jsonTextarea = document.getElementById('json-textarea');
    if (jsonTextarea) {
      jsonTextarea.style.borderColor = '#22c55e';
      setTimeout(() => {
        jsonTextarea.style.borderColor = '';
      }, 1000);
    }
  }, [project]);

  // Get current page blocks for block management
  const currentPageBlocks = currentPage?.sections || [];

  const sendPrompt = useCallback(async (prompt: string, options?: { forceNew?: boolean }) => {
    if (!prompt.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const token = await getAccessToken();

      const response = await fetch("/api/generate/blueprint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          prompt,
          currentProject: project,
          selectedSectionId: selectedSectionId,
          chatHistory: chatHistory,
          forceNew: options?.forceNew,
        }),
      });

      if (response.ok && response.headers.get("content-type")?.includes("x-ndjson") && response.body) {
        // Streaming generation: show build progress live in the chat
        const progressId = `progress-${Date.now()}`;
        const progressLines: string[] = [];
        setChatHistory(prev => [...prev, {
          id: progressId,
          role: "assistant",
          content: "Starting…",
          timestamp: new Date(),
        }]);
        const setProgressContent = (content: string) =>
          setChatHistory(prev => prev.map(m => (m.id === progressId ? { ...m, content } : m)));

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let newlineIndex;
          while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, newlineIndex).trim();
            buffer = buffer.slice(newlineIndex + 1);
            if (!line) continue;
            let event: any;
            try { event = JSON.parse(line); } catch { continue; }
            if (event.type === "progress") {
              progressLines.push(event.message);
              setProgressContent(progressLines.join("\n"));
            } else if (event.type === "done") {
              if (event.updatedProject) updateProject(event.updatedProject);
              setProgressContent(event.message || "Your website is ready!");
            } else if (event.type === "error") {
              setProgressContent(event.message || "Something went wrong while building your website.");
            }
          }
        }
        return;
      }

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || data?.error || `HTTP error! status: ${response.status}`);
      }

      if (data.updatedProject) {
        updateProject(data.updatedProject);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message || "I've updated your website based on your request.",
        timestamp: new Date(),
      };

      setChatHistory(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(`❌ [Chat] Error:`, error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: error instanceof Error && error.message && !error.message.startsWith("HTTP")
          ? error.message
          : "I'm sorry, I encountered an error. Could you try rephrasing your request?",
        timestamp: new Date(),
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }, [loading, project, selectedSectionId, chatHistory, updateProject]);

  const handleSendMessage = async () => {
    const message = currentMessage;
    setCurrentMessage("");
    await sendPrompt(message);
  };

  // Auto-generate the website from the description entered on the landing page
  const autoGeneratedRef = useRef(false);
  useEffect(() => {
    if (initialPrompt && !autoGeneratedRef.current) {
      autoGeneratedRef.current = true;
      setActiveSidebarPanel('chat');
      sendPrompt(initialPrompt, { forceNew: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const openPreview = () => {
    const jsonText = JSON.stringify(project);
    const previewId = generatePreviewId(jsonText, lastPreviewIdRef);
    // The debounced path reuses an ID without re-storing; always store latest data
    sessionStorage.setItem(previewId, jsonText);
    window.open(`/preview?id=${previewId}&page=${currentPageId}`, "_blank");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyJsonToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setJsonCopied(true);
      setTimeout(() => setJsonCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy JSON:', error);
    }
  };

  const applyJsonChanges = () => {
    try {
      const parsedProject = JSON.parse(jsonText);
      updateProject(parsedProject);
      console.log("✅ JSON changes applied successfully");
    } catch (error) {
      console.error("❌ Invalid JSON:", error);
      alert("Invalid JSON format. Please check your syntax.");
    }
  };

  const handleAddBlock = (blockType: string, targetLayoutId?: string, targetCellId?: string) => {
    console.log(`➕ Adding block: ${blockType}`, { targetLayoutId, targetCellId });
    
    if (targetLayoutId && targetCellId) {
      addBlockToCell(targetLayoutId, targetCellId, blockType);
    } else {
      addBlock(blockType, currentPageId);
    }
    
    setShowBlockLibrary(false);
    setBlockLibraryTarget({});
  };

  const openBlockLibrary = (layoutId?: string, cellId?: string) => {
    setBlockLibraryTarget({ layoutId, cellId });
    setShowBlockLibrary(true);
  };

  const toggleSidebarPanel = (panel: SidebarPanel) => {
    setActiveSidebarPanel(activeSidebarPanel === panel ? null : panel);
  };

  return (
    <TooltipProvider>
      <div className="h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-14 items-center px-4">
            <div className="mr-4">
              <h1 className="text-lg font-semibold">{project.title}</h1>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="gap-1">
                <Globe className="h-3 w-3" />
                {project.sitemap.length}{" "}
                {project.sitemap.length === 1 ? "page" : "pages"}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Layout className="h-3 w-3" />
                {currentPageBlocks.length} blocks
              </Badge>
            </div>

            <div className="ml-auto flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openBlockLibrary()}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Block
              </Button>
              <Button variant="outline" size="sm" onClick={openPreview}>
                <Sparkles className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </div>
          </div>
        </div>

        <div className="flex h-[calc(100vh-3.5rem)]">
          {/* Compact Icon Sidebar */}
          <div className="w-16 bg-muted/30 border-r flex flex-col items-center py-4 space-y-4">
            {/* Chat Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={activeSidebarPanel === 'chat' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-10 w-10 p-0"
                  onClick={() => toggleSidebarPanel('chat')}
                >
                  <MessageSquare className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>AI Chat Assistant</p>
              </TooltipContent>
            </Tooltip>

            {/* Pages Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={activeSidebarPanel === 'pages' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-10 w-10 p-0"
                  onClick={() => toggleSidebarPanel('pages')}
                >
                  <Layers3 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Page Management</p>
              </TooltipContent>
            </Tooltip>

            {/* JSON Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={activeSidebarPanel === 'json' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-10 w-10 p-0"
                  onClick={() => toggleSidebarPanel('json')}
                >
                  <Code className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>View/Edit JSON</p>
              </TooltipContent>
            </Tooltip>

            {/* Add Block Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0"
                  onClick={() => openBlockLibrary()}
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Add New Block</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex">
            <ResizablePanelGroup direction="horizontal" className="flex-1">
              {/* Preview Panel */}
              <ResizablePanel defaultSize={isPropertyEditorOpen ? 75 : 100}>
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-sm font-medium flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      {currentPage?.title || 'Website Preview'}
                      {currentPage?.slug && (
                        <Badge variant="outline" className="text-xs">
                          {currentPage.slug}
                        </Badge>
                      )}
                    </h2>
                  </div>
                  
                  <div className="flex-1 overflow-hidden">
                    <DirectPreview
                      project={project}
                      currentPageId={currentPageId}
                      selectedSectionId={selectedSectionId}
                      onSectionSelect={selectSection}
                      onSectionEdit={selectSection}
                      onAddBlock={openBlockLibrary}
                    />
                  </div>
                </div>
              </ResizablePanel>

              {/* Property Editor Panel */}
              {isPropertyEditorOpen && selectedSection && (
                <>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={25} minSize={20}>
                    <PropertyEditor
                      section={selectedSection}
                      onSectionUpdate={(sectionId, newData) => updateSection(sectionId, newData)}
                      onClose={closePropertyEditor}
                    />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </div>
        </div>

        {/* Chat Panel Sheet */}
        <Sheet open={activeSidebarPanel === 'chat'} onOpenChange={() => setActiveSidebarPanel(null)}>
          <SheetContent side="left" className="w-[400px] sm:w-[540px]">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                AI Chat Assistant
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-col h-[calc(100vh-8rem)] mt-6">
              <div className="flex-1 mb-4">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    {chatHistory.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${
                          message.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-line ${
                            message.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    ))}
                    {loading && (
                      <div className="flex justify-start">
                        <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                          <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex gap-2">
                  <Textarea
                    value={currentMessage}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCurrentMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Describe what you want to change..."
                    className="resize-none"
                    rows={2}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={loading || !currentMessage.trim()}
                    size="sm"
                  >
                    Send
                  </Button>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Pages Panel Sheet */}
        <Sheet open={activeSidebarPanel === 'pages'} onOpenChange={() => setActiveSidebarPanel(null)}>
          <SheetContent side="left" className="w-[400px] sm:w-[540px]">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Layers3 className="h-5 w-5" />
                Page Management
              </SheetTitle>
            </SheetHeader>

            <div className="mt-6">
              <PageManager
                pages={project.sitemap}
                currentPageId={currentPageId}
                onPageSelect={selectPage}
                onPageAdd={addPage}
                onPageUpdate={updatePage}
                onPageDelete={deletePage}
                onPageReorder={reorderPages}
                onNavigationUpdate={updateNavigation}
                navigation={project.navigation?.items || []}
              />
            </div>
          </SheetContent>
        </Sheet>

        {/* JSON Panel Sheet */}
        <Sheet open={activeSidebarPanel === 'json'} onOpenChange={() => setActiveSidebarPanel(null)}>
          <SheetContent side="left" className="w-[500px] sm:w-[600px]">
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Project JSON
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyJsonToClipboard}
                    className="gap-2"
                  >
                    {jsonCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={applyJsonChanges}
                  >
                    Apply
                  </Button>
                </div>
              </SheetTitle>
            </SheetHeader>
            
            <div className="mt-6 h-[calc(100vh-8rem)]">
              <Textarea
                id="json-textarea"
                value={jsonText}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setJsonText(e.target.value)}
                className="h-full font-mono text-xs resize-none"
                placeholder="Project JSON will appear here..."
              />
            </div>
          </SheetContent>
        </Sheet>

        {/* Block Library Modal */}
        <BlockLibrary
          isOpen={showBlockLibrary}
          onClose={() => setShowBlockLibrary(false)}
          onAddBlock={handleAddBlock}
          targetLayoutId={blockLibraryTarget.layoutId}
          targetCellId={blockLibraryTarget.cellId}
        />
      </div>
    </TooltipProvider>
  );
}

export default function ModernEditor({ initial, initialPrompt }: EditorProps) {
  const user = useOptionalAuth()?.user ?? null;
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced auto-save: every project change is persisted ~1.2s after the
  // last edit (Supabase when the projects table exists, localStorage otherwise).
  const handleProjectUpdate = useCallback((project: Project) => {
    if (!user) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      const target = await saveProject(user.id, project);
      console.log(`💾 [Editor] Project "${project.title}" saved (${target})`);
    }, 1200);
  }, [user]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return (
    <EditorProvider
      initialProject={initial}
      onProjectUpdate={handleProjectUpdate}
    >
      <ModernEditorContent initialPrompt={initialPrompt} />
    </EditorProvider>
  );
}
