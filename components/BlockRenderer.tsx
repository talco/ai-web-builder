import React from "react";
import dynamic from "next/dynamic";
import { SectionMeta } from "@core/siteModel";

const map: Record<string, any> = {
  HERO: dynamic(() => import("./blocks/Hero")),
  FEATURES: dynamic(() => import("./blocks/Features")),
  CONTACT: dynamic(() => import("./blocks/Contact"))
};

export function BlockRenderer({ section }: { section: SectionMeta }) {
  const Comp = map[section.blockType];
  if (!Comp) return null;
  return <Comp data={section.data} />;
}
