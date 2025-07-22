import { BlockRenderer } from "@/components/BlockRenderer";
import { Project } from "@core/siteModel";

function getProject(search: string): Project | null {
  const params = new URLSearchParams(search);
  const state = params.get("state");
  if (!state) return null;
  try { return JSON.parse(state); } catch { return null; }
}

export default function Preview({ searchParams }: { searchParams: Record<string,string|undefined> }) {
  const project = getProject("state="+searchParams.state);
  if (!project) return <p>invalid</p>;
  const home = project.sitemap[0];
  return (
    <main>
      {home.sections.map(sec => <BlockRenderer key={sec.id} section={sec} />)}
    </main>
  );
}
