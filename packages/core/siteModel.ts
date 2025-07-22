export type Project = {
  id: string;
  title: string;
  brandVoice: string;
  sitemap: PageMeta[];
};

export type PageMeta = {
  id: string;
  slug: string;
  title: string;
  sections: SectionMeta[];
};

export type SectionMeta = {
  id: string;
  blockType: string;
  data: any;
};
