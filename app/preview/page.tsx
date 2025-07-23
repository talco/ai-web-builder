"use client";
import { BlockRenderer } from "@/components/BlockRenderer";
import { Project } from "@core/siteModel";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function getProject(id: string): Project | null {
  if (typeof window === 'undefined') return null;
  try {
    const jsonText = sessionStorage.getItem(id);
    if (!jsonText) return null;
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

export default function Preview() {
  const searchParams = useSearchParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) {
      const projectData = getProject(id);
      setProject(projectData);
    }
    setLoading(false);
  }, [searchParams]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">Loading preview...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">
          Unable to load website preview. Please try regenerating from the editor.
        </div>
      </div>
    );
  }

  const home = project.sitemap[0];
  if (!home || !home.sections) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">No content to display.</div>
      </div>
    );
  }

  return (
    <main>
      {home.sections.map(sec => <BlockRenderer key={sec.id} section={sec} />)}
    </main>
  );
}
