"use client";
import React, { useState } from "react";
import { Project } from "@core/siteModel";

export default function Editor({ initial }: { initial: Project }) {
  const [jsonText, setJsonText] = useState(JSON.stringify(initial, null, 2));
  const [project, setProject] = useState<Project>(initial);

  function apply() {
    try {
      const obj = JSON.parse(jsonText);
      setProject(obj);
    } catch (e) {
      alert("Invalid JSON");
    }
  }

  return (
    <div className="flex">
      <div className="w-1/2 h-screen overflow-auto p-4 bg-slate-900 text-slate-100">
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="w-full h-[80vh] bg-slate-800 p-2 font-mono text-xs"
        />
        <button onClick={apply} className="mt-2 bg-emerald-500 px-4 py-2 rounded text-black">Apply</button>
      </div>
      <iframe src={`/preview?state=${encodeURIComponent(jsonText)}`} className="w-1/2 h-screen border-0" />
    </div>
  );
}
