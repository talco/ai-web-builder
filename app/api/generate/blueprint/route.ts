import { NextRequest, NextResponse } from "next/server";
import { uid } from "@core/id";

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();
  // SUPER MOCK: returns fixed structure
  const project = {
    id: uid(),
    title: "Generated Site",
    brandVoice: "neutral",
    sitemap: [
      { id: uid(), slug: "home", title: "Home", sections: [] }
    ]
  };
  return NextResponse.json(project);
}
