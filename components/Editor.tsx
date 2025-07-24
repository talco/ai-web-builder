// components/Editor.tsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import { Project } from "@core/siteModel";
import { EditorProvider, useEditor } from "@/contexts/EditorContext";
import { PropertyEditor } from "@/components/PropertyEditor";
import { DirectPreview } from "@/components/DirectPreview";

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

function EditorContent({ initialPrompt }: { initialPrompt?: string }) {
  const { 
    selectedSectionId, 
    selectedSection, 
    project, 
    isPropertyEditorOpen,
    selectSection,
    updateSection,
    updateProject,
    closePropertyEditor,
    getContextForChat 
  } = useEditor();

  console.log(`🚀 [Editor] Component render - initialPrompt: "${initialPrompt}"`);
  console.log(`   - Initial project title: ${project.title}`);
  console.log(`   - Selected section: ${selectedSectionId}`);
  console.log(`   - Timestamp: ${new Date().toISOString()}`);

  const [currentMessage, setCurrentMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant", 
      content: initialPrompt 
        ? "Perfect! I understand you want to build a website. Let me create an initial blueprint based on your description, and then we can refine it together. Click on any section in the preview to edit it!"
        : "Hello! I'm here to help you build your website. Tell me about your business, what kind of website you need, or ask me to modify the current design. Click on any section in the preview to start editing!",
      timestamp: new Date()
    }
  ]);
  const [jsonText, setJsonText] = useState(() => {
    const json = JSON.stringify(project, null, 2);
    console.log(`📄 [Editor] Initial jsonText set, length: ${json.length}`);
    return json;
  });
  const [loading, setLoading] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [hasProcessedInitialPrompt, setHasProcessedInitialPrompt] = useState(() => {
    console.log(`✅ [Editor] hasProcessedInitialPrompt initialized: false`);
    return false;
  });
  const [isProcessingInitial, setIsProcessingInitial] = useState(() => {
    console.log(`⏳ [Editor] isProcessingInitial initialized: false`);
    return false;
  });
  const [jsonLastUpdated, setJsonLastUpdated] = useState<Date | null>(null);
  const [jsonHighlight, setJsonHighlight] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const initialProcessedRef = useRef<string | null>(null); // Track which initial prompt was processed
  const lastPreviewIdRef = useRef<string | null>(null); // Track last preview ID to prevent rapid generation

  // Update JSON text when project changes
  useEffect(() => {
    const newJson = JSON.stringify(project, null, 2);
    if (newJson !== jsonText) {
      setJsonText(newJson);
      setJsonLastUpdated(new Date());
      
      // Trigger highlight animation
      setJsonHighlight(true);
      setTimeout(() => setJsonHighlight(false), 1000);
      
      console.log(`📄 [Editor] JSON updated due to project changes`);
    }
  }, [project, jsonText]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    console.log(`📜 [Editor] Chat history updated, length: ${chatHistory.length}`);
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // Process initial prompt when component mounts
  useEffect(() => {
    console.log(`🔄 [Editor] Initial prompt effect triggered`);
    console.log(`   - initialPrompt: "${initialPrompt}"`);
    console.log(`   - initialProcessedRef.current: "${initialProcessedRef.current}"`);
    console.log(`   - hasProcessedInitialPrompt: ${hasProcessedInitialPrompt}`);
    console.log(`   - isProcessingInitial: ${isProcessingInitial}`);

    if (initialPrompt && 
        !hasProcessedInitialPrompt && 
        !isProcessingInitial && 
        initialProcessedRef.current !== initialPrompt) {
      
      console.log(`🎯 [Editor] Processing initial prompt: "${initialPrompt}"`);
      setIsProcessingInitial(true);
      initialProcessedRef.current = initialPrompt;
      
      setTimeout(() => {
        processInitialPrompt(initialPrompt);
      }, 500); // Small delay to ensure component is ready
    }
  }, [initialPrompt, hasProcessedInitialPrompt, isProcessingInitial]);

  async function processInitialPrompt(prompt: string) {
    console.log(`🤖 [Editor] Processing initial prompt: "${prompt}"`);
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("/api/generate/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: prompt,
          currentProject: project 
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`📥 [Editor] Received response from API:`, data);

      if (data.updatedProject) {
        updateProject(data.updatedProject);
        console.log(`✅ [Editor] Project updated successfully`);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message || "I've created your website! You can now click on any section to edit it, or ask me to make changes.",
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, assistantMessage]);
      setHasProcessedInitialPrompt(true);
      console.log(`🎉 [Editor] Initial prompt processed successfully`);

    } catch (error) {
      console.error(`❌ [Editor] Error processing initial prompt:`, error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        timestamp: new Date()
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setIsProcessingInitial(false);
    }
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  async function sendMessage() {
    if (!currentMessage.trim() || loading) return;

    console.log(`💬 [Editor] Sending message: "${currentMessage}"`);
    
    // Add context information if a section is selected
    const contextInfo = getContextForChat();
    const messageWithContext = selectedSection 
      ? `${currentMessage}\n\nContext: ${contextInfo}`
      : currentMessage;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: currentMessage,
      timestamp: new Date()
    };

    setChatHistory([...chatHistory, userMessage]);
    setCurrentMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/generate/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: messageWithContext,
          currentProject: project,
          selectedSectionId: selectedSectionId 
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`📥 [Editor] Received response:`, data);

      if (data.updatedProject) {
        updateProject(data.updatedProject);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message || "I've updated your website based on your request!",
        timestamp: new Date()
      };

      setChatHistory([...chatHistory, userMessage, assistantMessage]);
    } catch (error) {
      console.error(`❌ [Editor] Error:`, error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        timestamp: new Date()
      };
      setChatHistory([...chatHistory, userMessage, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  // Apply manual JSON edits
  function applyJson() {
    try {
      const obj = JSON.parse(jsonText);
      updateProject(obj);
      const updateMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: "Applied your JSON changes! The preview has been updated.",
        timestamp: new Date()
      };
      setChatHistory([...chatHistory, updateMessage]);
    } catch {
      alert("Invalid JSON");
    }
  }

  // Reset to start over
  function startOver() {
    if (confirm("Are you sure you want to start over? This will clear all chat history and reset the website.")) {
      setChatHistory([
        {
          id: "1",
          role: "assistant", 
          content: "Hello! I'm here to help you build your website. Tell me about your business, what kind of website you need, or ask me to modify the current design. Click on any section in the preview to start editing!",
          timestamp: new Date()
        }
      ]);
      updateProject(project); // Reset to initial
      setCurrentMessage("");
      setHasProcessedInitialPrompt(false);
      selectSection(''); // Clear selection
    }
  }

  const handleSectionEdit = (sectionId: string) => {
    console.log(`✏️ [Editor] Double-clicked section: ${sectionId}`);
    selectSection(sectionId);
    // Property editor will auto-open via context
  };

  return (
    <div className="flex h-screen relative">
      {/* Left panel: Chat interface */}
      <div className={`${isPropertyEditorOpen ? 'w-1/4' : 'w-1/3'} flex flex-col border-r transition-all duration-300`}>
        {/* Chat header */}
        <div className="p-4 border-b bg-slate-50">
          <h2 className="font-semibold text-lg">AI Website Builder Chat</h2>
          {selectedSection && (
            <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
              <span className="text-blue-700 font-medium">
                Editing: {selectedSection.blockType.replace('_', ' ')}
              </span>
              <button
                onClick={() => selectSection('')}
                className="ml-2 text-blue-500 hover:text-blue-700"
              >
                ✕
              </button>
            </div>
          )}
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setShowJson(!showJson)}
              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300 transition-colors"
            >
              {showJson ? "Hide" : "Show"} JSON
            </button>
            <button
              onClick={() => setChatHistory([chatHistory[0]])}
              className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
            >
              Clear Chat
            </button>
            <button
              onClick={startOver}
              className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatHistory.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg ${
                  message.role === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                <div className={`text-xs mt-1 opacity-70`}>
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 p-3 rounded-lg">
                <div className="text-sm flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  AI is thinking...
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Message input */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <textarea
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                selectedSection 
                  ? `Ask me to modify the ${selectedSection.blockType.replace('_', ' ').toLowerCase()} section...`
                  : "Ask me to modify your website, add features, change content..."
              }
              className="flex-1 border rounded-lg p-2 resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={2}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !currentMessage.trim()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50 hover:bg-blue-600 transition-colors"
            >
              Send
            </button>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Press Enter to send, Shift+Enter for new line
            {selectedSection && (
              <span className="text-blue-600"> • Editing {selectedSection.blockType.replace('_', ' ')}</span>
            )}
          </div>
        </div>

        {/* JSON editor (collapsible) */}
        {showJson && (
          <div className="border-t p-4 max-h-64 overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Project JSON</h3>
              {jsonLastUpdated && (
                <div className="text-xs text-gray-500">
                  Updated: {jsonLastUpdated.toLocaleTimeString()}
                </div>
              )}
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className={`w-full h-32 font-mono text-xs border p-2 focus:ring-2 focus:ring-blue-500 transition-all duration-300 ${
                jsonHighlight ? 'ring-2 ring-green-500 bg-green-50' : ''
              }`}
            />
            <div className="flex items-center justify-between mt-2">
              <button
                onClick={applyJson}
                className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
              >
                Apply JSON
              </button>
              {jsonHighlight && (
                <div className="text-xs text-green-600 animate-pulse">
                  ✨ Auto-updated from property changes
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Center panel: Preview */}
      <div className={`${isPropertyEditorOpen ? 'w-1/2' : 'w-2/3'} flex flex-col transition-all duration-300`}>
        <div className="p-2 border-b bg-slate-50 text-sm text-gray-600">
          Preview • Click sections to edit • Double-click to open properties
        </div>
        <div className="flex-1">
          <DirectPreview
            project={project}
            selectedSectionId={selectedSectionId}
            onSectionSelect={selectSection}
            onSectionEdit={handleSectionEdit}
          />
        </div>
      </div>

      {/* Right panel: Property Editor */}
      {isPropertyEditorOpen && selectedSection && (
        <div className="w-1/4">
          <PropertyEditor
            section={selectedSection}
            onSectionUpdate={updateSection}
            onClose={closePropertyEditor}
          />
        </div>
      )}
    </div>
  );
}

export default function Editor({ initial, initialPrompt }: EditorProps) {
  return (
    <EditorProvider 
      initialProject={initial} 
      onProjectUpdate={(project) => {
        console.log('Project updated:', project.title);
      }}
    >
      <EditorContent initialPrompt={initialPrompt} />
    </EditorProvider>
  );
}
