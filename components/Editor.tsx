// components/Editor.tsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import { Project } from "@core/siteModel";
import { EditorProvider, useEditor } from "@/contexts/EditorContext";
import { PropertyEditor } from "@/components/PropertyEditor";
import { DirectPreview } from "@/components/DirectPreview";
import { BlockLibrary } from "@/components/modern/BlockLibrary";
import { PageManager } from "@/components/modern/PageManager";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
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

  const [activeTab, setActiveTab] = useState("chat");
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

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: currentMessage,
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    setCurrentMessage("");
    setLoading(true);

    try {
      const context = getContextForChat();
      console.log(`🤖 [Chat] Sending message with context:`, context);

      const response = await fetch("/api/generate/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: currentMessage,
          currentProject: project,
          selectedSectionId: selectedSectionId,
          context: context
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`✅ [Chat] Received response:`, data);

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
        content: "I'm sorry, I encountered an error. Could you try rephrasing your request?",
        timestamp: new Date(),
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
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

  return (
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
              {project.sitemap.length} {project.sitemap.length === 1 ? 'page' : 'pages'}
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
            <Button variant="outline" size="sm">
              <Sparkles className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <ResizablePanelGroup direction="horizontal" className="h-[calc(100vh-3.5rem)]">
        {/* Left Panel - Chat/Pages/JSON */}
        <ResizablePanel defaultSize={30} minSize={25}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
            <div className="border-b px-4 pt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="chat" className="gap-2">
                  <MessageSquare className="h-4 w-4" />
                  AI Chat
                </TabsTrigger>
                <TabsTrigger value="pages" className="gap-2">
                  <Layers3 className="h-4 w-4" />
                  Pages
                </TabsTrigger>
                <TabsTrigger value="json" className="gap-2">
                  <Code className="h-4 w-4" />
                  JSON
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Chat Tab */}
            <TabsContent value="chat" className="flex-1 flex flex-col mt-0">
              <div className="flex-1 p-4">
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
                          className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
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
              
              <div className="border-t p-4">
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
            </TabsContent>

            {/* Pages Tab */}
            <TabsContent value="pages" className="flex-1 flex flex-col mt-0 p-4">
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
            </TabsContent>

            {/* JSON Tab */}
            <TabsContent value="json" className="flex-1 flex flex-col mt-0">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-sm font-medium">Project JSON</h3>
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
              </div>
              
              <div className="flex-1 p-4">
                <Textarea
                  id="json-textarea"
                  value={jsonText}
                                     onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setJsonText(e.target.value)}
                  className="h-full font-mono text-xs resize-none"
                  placeholder="Project JSON will appear here..."
                />
              </div>
            </TabsContent>
          </Tabs>
        </ResizablePanel>

        <ResizableHandle />

        {/* Preview Panel */}
        <ResizablePanel defaultSize={isPropertyEditorOpen ? 45 : 70}>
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

      {/* Block Library Modal */}
      <BlockLibrary
        isOpen={showBlockLibrary}
        onClose={() => setShowBlockLibrary(false)}
        onAddBlock={handleAddBlock}
        targetLayoutId={blockLibraryTarget.layoutId}
        targetCellId={blockLibraryTarget.cellId}
      />
    </div>
  );
}

export default function ModernEditor({ initial, initialPrompt }: EditorProps) {
  return (
    <EditorProvider 
      initialProject={initial} 
      onProjectUpdate={(project) => {
        console.log('🔄 Project updated:', project.title);
      }}
    >
      <ModernEditorContent initialPrompt={initialPrompt} />
    </EditorProvider>
  );
}
