import "./globals.css";
import React from "react";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata = { title: "AI Site Builder POC" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
