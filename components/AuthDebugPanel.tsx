"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";

export function AuthDebugPanel() {
  const { user, profile, loading } = useAuth();
  const [renderCount, setRenderCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date().toISOString());

  useEffect(() => {
    setRenderCount(prev => prev + 1);
    setLastUpdate(new Date().toISOString());
  });

  if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
    return (
      <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-4 rounded-lg text-xs max-w-sm shadow-lg z-50">
        <h4 className="font-bold mb-2">🔧 Auth Debug Panel</h4>
        <div className="space-y-1">
          <div>Renders: <span className="text-yellow-300">{renderCount}</span></div>
          <div>Loading: <span className={loading ? "text-red-300" : "text-green-300"}>{loading.toString()}</span></div>
          <div>User: <span className="text-blue-300">{user?.email || 'null'}</span></div>
          <div>Profile: <span className="text-purple-300">{profile?.email || 'null'}</span></div>
          <div className="text-gray-400 text-xs">Last: {lastUpdate.split('T')[1].split('.')[0]}</div>
        </div>
      </div>
    );
  }

  return null;
} 