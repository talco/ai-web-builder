// components/Editor.tsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import { Project } from "@core/siteModel";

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

export default function Editor({ initial, initialPrompt }: EditorProps) {
  console.log(`🚀 [Editor] Component render - initialPrompt: "${initialPrompt}"`);
  console.log(`   - Initial project title: ${initial.title}`);
  console.log(`   - Timestamp: ${new Date().toISOString()}`);

  const [currentMessage, setCurrentMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "assistant", 
      content: initialPrompt 
        ? "Perfect! I understand you want to build a website. Let me create an initial blueprint based on your description, and then we can refine it together."
        : "Hello! I'm here to help you build your website. Tell me about your business, what kind of website you need, or ask me to modify the current design.",
      timestamp: new Date()
    }
  ]);
  const [jsonText, setJsonText] = useState(() => {
    const json = JSON.stringify(initial, null, 2);
    console.log(`📄 [Editor] Initial jsonText set, length: ${json.length}`);
    return json;
  });
  const [project, setProject] = useState<Project>(() => {
    console.log(`🏗️ [Editor] Initial project set:`, initial.title);
    return initial;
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
  const chatEndRef = useRef<HTMLDivElement>(null);
  const initialProcessedRef = useRef<string | null>(null); // Track which initial prompt was processed
  const lastPreviewIdRef = useRef<string | null>(null); // Track last preview ID to prevent rapid generation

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
    console.log(`   - isProcessingInitial: ${isProcessingInitial}`);
    
    // Check if this exact prompt has already been processed
    if (initialPrompt && 
        initialPrompt !== initialProcessedRef.current && 
        !isProcessingInitial) {
      
      console.log(`🎯 [Editor] Processing initial prompt: "${initialPrompt}"`);
      
      setIsProcessingInitial(true);
      setHasProcessedInitialPrompt(true);
      initialProcessedRef.current = initialPrompt;
      
      // Create unique message with timestamp and random component
      const userMessage: ChatMessage = {
        id: `initial-user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        role: "user", 
        content: initialPrompt,
        timestamp: new Date()
      };
      
      console.log(`💬 [Editor] Created user message with ID: ${userMessage.id}`);
      
      // Update chat history with existence check inside the setter
      setChatHistory(prev => {
        console.log(`📝 [Editor] Setting chat history, current length: ${prev.length}`);
        
        // Check if this prompt already exists in current history
        const exists = prev.some(msg => 
          msg.role === "user" && 
          msg.content === initialPrompt && 
          msg.id.startsWith('initial-user-')
        );
        
        if (exists) {
          console.log(`❌ [Editor] Duplicate found! Not adding message`);
          setIsProcessingInitial(false);
          return prev; // Don't add duplicate
        }
        
        console.log(`✅ [Editor] Adding message to history`);
        const newHistory = [...prev, userMessage];
        
        // Process message asynchronously to avoid race conditions
        setTimeout(() => {
          console.log(`🤖 [Editor] Starting AI processing for: "${initialPrompt}"`);
          processMessage(initialPrompt, newHistory);
          setIsProcessingInitial(false);
        }, 0);
        
        return newHistory;
      });
    } else {
      console.log(`⏭️ [Editor] Skipping initial prompt processing`);
      if (!initialPrompt) console.log(`   - No initial prompt`);
      if (initialPrompt === initialProcessedRef.current) console.log(`   - Already processed this prompt`);
      if (isProcessingInitial) console.log(`   - Already processing`);
    }
  }, [initialPrompt, isProcessingInitial]);

  // Cleanup ref when component unmounts or initialPrompt changes
  useEffect(() => {
    return () => {
      if (initialProcessedRef.current !== initialPrompt) {
        console.log(`🧹 [Editor] Cleaning up initialProcessedRef`);
        initialProcessedRef.current = null;
      }
    };
  }, [initialPrompt]);

  // Debug: Track when project changes
  useEffect(() => {
    console.log(`🏗️ [Editor] Project state updated: ${project.title}`);
  }, [project]);

  // Debug: Track when jsonText changes
  useEffect(() => {
    console.log(`📄 [Editor] JSON text state updated, length: ${jsonText.length}`);
  }, [jsonText]);

  // Debug: Track component mount/unmount (helps identify HMR)
  useEffect(() => {
    console.log(`🎬 [Editor] Component mounted`);
    return () => {
      console.log(`🎬 [Editor] Component unmounting`);
    };
  }, []);

  // Send message to AI
  async function sendMessage() {
    if (!currentMessage.trim() || loading) return;
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: currentMessage,
      timestamp: new Date()
    };

    const newChatHistory = [...chatHistory, userMessage];
    setChatHistory(newChatHistory);
    setCurrentMessage("");
    
    await processMessage(currentMessage, newChatHistory);
  }

  // Process message (separated for reuse with initial prompt)
  async function processMessage(messageContent: string, currentChatHistory: ChatMessage[]) {
    console.log(`🚀 [processMessage] Starting AI request`);
    console.log(`   - Message: "${messageContent}"`);
    console.log(`   - Chat history length: ${currentChatHistory.length}`);
    console.log(`   - Current project: ${project.title}`);
    
    setLoading(true);

    try {
      console.log(`📡 [processMessage] Making API request to /api/generate/blueprint`);
      
      const res = await fetch("/api/generate/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: messageContent, 
          jsonText,
          chatHistory: currentChatHistory.slice(-5) // Send last 5 messages for context
        }),
      });
      
      if (!res.ok) throw new Error(await res.text());
      const response = await res.json();
      
      console.log(`📥 [processMessage] Received API response:`, response);
      
      let aiMessage: ChatMessage;
      let newProject: Project;
      
      if (response.message) {
        // AI sent a conversational response
        console.log(`💬 [processMessage] Conversational response: "${response.message}"`);
        aiMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response.message,
          timestamp: new Date()
        };
        newProject = response.project || project;
      } else {
        // AI sent a new project directly
        console.log(`🏗️ [processMessage] New project received: "${response.title}"`);
        newProject = response;
        aiMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant", 
          content: "I've created your website blueprint! Check out the preview on the right. What would you like to adjust?",
          timestamp: new Date()
        };
      }

      console.log(`💾 [processMessage] Updating project and chat history`);
      console.log(`   - New project title: ${newProject.title}`);
      console.log(`   - AI message ID: ${aiMessage.id}`);

      setProject(prev => {
        console.log(`🏗️ [setState] Project changing from "${prev.title}" to "${newProject.title}"`);
        return newProject;
      });
      
      const newJsonText = JSON.stringify(newProject, null, 2);
      setJsonText(prev => {
        console.log(`📄 [setState] JSON text changing, length: ${prev.length} -> ${newJsonText.length}`);
        return newJsonText;
      });
      
      setChatHistory(prev => {
        console.log(`📜 [setState] Chat history changing, length: ${prev.length} -> ${[...currentChatHistory, aiMessage].length}`);
        return [...currentChatHistory, aiMessage];
      });
      
    } catch (err: any) {
      console.error(`❌ [processMessage] Error:`, err);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error: ${err.message}. Please try again.`,
        timestamp: new Date()
      };
      console.log(`💬 [processMessage] Adding error message: ${errorMessage.id}`);
      setChatHistory([...currentChatHistory, errorMessage]);
    } finally {
      console.log(`🏁 [processMessage] Setting loading to false`);
      setLoading(false);
    }
  }

  // Handle Enter key
  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  // Apply manual JSON edits
  function applyJson() {
    try {
      const obj = JSON.parse(jsonText);
      setProject(obj);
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
          content: "Hello! I'm here to help you build your website. Tell me about your business, what kind of website you need, or ask me to modify the current design.",
          timestamp: new Date()
        }
      ]);
      setProject(initial);
      setJsonText(JSON.stringify(initial, null, 2));
      setCurrentMessage("");
      setHasProcessedInitialPrompt(false);
    }
  }

  return (
    <div className="flex h-screen">
      {/* Left panel: Chat interface */}
      <div className="w-1/2 flex flex-col border-r">
        {/* Chat header */}
        <div className="p-4 border-b bg-slate-50">
          <h2 className="font-semibold text-lg">AI Website Builder Chat</h2>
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
              placeholder="Ask me to modify your website, add features, change content..."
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
          </div>
        </div>

        {/* JSON editor (collapsible) */}
        {showJson && (
          <div className="border-t p-4 max-h-64 overflow-hidden">
            <h3 className="font-medium mb-2">Project JSON</h3>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full h-32 font-mono text-xs border p-2 focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={applyJson}
              className="mt-2 px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
            >
              Apply JSON
            </button>
          </div>
        )}
      </div>

      {/* Right panel: live preview */}
      <iframe
                        src={`/preview?id=${generatePreviewId(jsonText, lastPreviewIdRef)}`}
        className="w-1/2 h-full border-0"
      />
    </div>
  );
}
