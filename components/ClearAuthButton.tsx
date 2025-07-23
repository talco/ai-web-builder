"use client";

export function ClearAuthButton() {
  const clearAuth = () => {
    console.log('🧹 [ClearAuth] Clearing all auth data');
    
    // Clear localStorage
    localStorage.clear();
    
    // Clear sessionStorage
    sessionStorage.clear();
    
    // Clear cookies (basic attempt)
    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=");
      const name = eqPos > -1 ? c.substr(0, eqPos) : c;
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    });
    
    // Reload page
    window.location.reload();
  };

  return (
    <button
      onClick={clearAuth}
      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
    >
      🧹 Clear Auth & Reload
    </button>
  );
} 