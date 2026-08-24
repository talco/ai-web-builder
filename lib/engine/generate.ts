import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { Project, PageMeta, SectionMeta } from "@core/siteModel";
import { colorSchemas } from "@core/colorSchemas";
import { uid } from "@core/id";
import { resolveImage } from "./images";

// Two-stage generation pipeline:
//   1. PLAN — one call decides identity, tone, theme and page/section structure.
//   2. WRITE — one call per section, in parallel, each against a strict schema
//      matching what the block components render. Images come back as search
//      queries and are resolved to real URLs afterwards (see images.ts).

const SECTION_TYPES = [
  "HERO_WITH_IMAGE",
  "SERVICES_WITH_ICONS",
  "GALLERY",
  "TESTIMONIALS_WITH_PHOTOS",
  "TEAM",
  "CONTACT",
] as const;

const PlanSchema = z.object({
  title: z.string().describe("The business/website name, short"),
  brandVoice: z.string().describe("Tone and personality in one sentence"),
  industry: z.string().describe("The business's industry, e.g. 'artisan bakery'"),
  theme: z.enum(["professional", "creative", "modern", "warm", "minimal"]),
  pages: z
    .array(
      z.object({
        title: z.string(),
        slug: z.string().describe("URL slug, lowercase, no spaces"),
        sections: z
          .array(
            z.object({
              blockType: z.enum(SECTION_TYPES),
              purpose: z
                .string()
                .describe("What this section must achieve for a visitor, one sentence"),
            })
          )
          .min(1)
          .describe("3 to 6 sections"),
      })
    )
    .min(1)
    .describe("1 page unless the brief clearly needs more, at most 2"),
});
type Plan = z.infer<typeof PlanSchema>;
type PlannedSection = Plan["pages"][number]["sections"][number];

const ImageRequest = z.object({
  query: z.string().describe("2-5 word stock-photo search query, concrete and visual"),
  alt: z.string().describe("Descriptive alt text for accessibility"),
});

const SectionContentSchemas = {
  HERO_WITH_IMAGE: z.object({
    headline: z.string().describe("Max 8 words, specific to this business"),
    subheadline: z.string().describe("One sentence, concrete, no marketing filler"),
    ctaLabel: z.string().describe("2-3 words"),
    ctaHref: z.string().describe("An anchor like #contact or #services"),
    image: ImageRequest,
    layout: z.enum(["image-left", "image-right", "split-screen"]),
  }),
  SERVICES_WITH_ICONS: z.object({
    title: z.string(),
    description: z.string(),
    services: z
      .array(
        z.object({
          title: z.string(),
          description: z.string().describe("One concrete sentence"),
          emoji: z.string().describe("A single emoji representing this service"),
        })
      )
      .describe("3 to 6 services"),
  }),
  GALLERY: z.object({
    title: z.string(),
    description: z.string(),
    images: z.array(ImageRequest).describe("4 to 6 images"),
  }),
  TESTIMONIALS_WITH_PHOTOS: z.object({
    title: z.string(),
    testimonials: z
      .array(
        z.object({
          quote: z.string().describe("Sounds like a real person, mentions something specific"),
          author: z.string().describe("A plausible full name"),
          role: z.string().describe("e.g. 'Regular customer' or their job"),
          rating: z.number().describe("4 or 5"),
          portrait: ImageRequest,
        })
      )
      .describe("2 to 4 testimonials"),
  }),
  TEAM: z.object({
    title: z.string(),
    description: z.string(),
    members: z
      .array(
        z.object({
          name: z.string(),
          role: z.string(),
          bio: z.string().describe("One sentence"),
          portrait: ImageRequest,
        })
      )
      .describe("2 to 4 members"),
  }),
  CONTACT: z.object({
    title: z.string(),
    description: z.string(),
  }),
} as const;

// One structured LLM call: OpenAI JSON mode, then parse + zod-validate
// ourselves, with a single corrective retry. Deliberately avoids LangChain's
// structured-output parsers, whose failures are opaque ("Failed to parse").
async function structuredCall(
  schema: z.ZodTypeAny,
  name: string,
  system: string,
  human: string
): Promise<any> {
  const llm = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.7,
    maxTokens: 4000,
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelKwargs: { response_format: { type: "json_object" } },
  });

  const systemWithSchema = `${system}

Respond with a single JSON object only (no markdown, no commentary) that matches this JSON Schema:
${JSON.stringify(zodToJsonSchema(schema))}`;

  let lastError: Error = new Error(`${name}: no attempts made`);
  const messages: [string, string][] = [
    ["system", systemWithSchema],
    ["human", human],
  ];

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await llm.invoke(messages);
    const text = typeof res.content === "string" ? res.content : JSON.stringify(res.content);
    try {
      const parsed = JSON.parse(text);
      const valid = schema.safeParse(parsed);
      if (valid.success) return valid.data;
      lastError = new Error(
        `${name} failed validation: ${valid.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ")}`
      );
    } catch {
      lastError = new Error(`${name} returned invalid JSON (possibly truncated)`);
    }
    console.warn(`⚠️ [engine] ${lastError.message} — retrying (${attempt + 1}/2)`);
    messages.push([
      "human",
      `Your previous answer was rejected: ${lastError.message}. Respond again with ONLY the corrected JSON object.`,
    ]);
  }
  throw lastError;
}

async function generatePlan(brief: string): Promise<Plan> {
  return structuredCall(
    PlanSchema,
    "website plan",
    `You are a website strategist. Design the structure of a website for the business described by the user.

Rules:
- Default to ONE page unless the brief clearly needs more.
- Every page starts with HERO_WITH_IMAGE and ends with CONTACT.
- Pick sections that serve THIS business, not a generic template.
- GALLERY only for visual businesses (food, design, photography, spaces).
- TEAM only when people are the product (agencies, clinics, trainers).
- The theme must match the business's character.`,
    brief
  );
}

async function generateSectionContent(
  brief: string,
  plan: Plan,
  section: PlannedSection
): Promise<any> {
  return structuredCall(
    SectionContentSchemas[section.blockType],
    `${section.blockType} content`,
    `You write website content for "${plan.title}" (${plan.industry}).
Brand voice: ${plan.brandVoice}

You are writing ONE section of type ${section.blockType}.
Its purpose: ${section.purpose}

Rules:
- Be specific to this business. Use real details from the brief; never invent prices, addresses or dates — leave those out rather than making them up.
- No generic filler like "Welcome to our website" or "quality meets tradition".
- Image queries must be concrete and visual (e.g. "sourdough bread rustic oven", not "bakery vibes").`,
    `The business, as described by its owner:\n\n${brief}`
  );
}

async function toSectionData(blockType: PlannedSection["blockType"], content: any): Promise<any> {
  switch (blockType) {
    case "HERO_WITH_IMAGE":
      return {
        headline: content.headline,
        subheadline: content.subheadline,
        ctaLabel: content.ctaLabel,
        ctaHref: content.ctaHref,
        image: await resolveImage(content.image.query, content.image.alt, 800, 600),
        layout: content.layout,
      };
    case "SERVICES_WITH_ICONS":
      return {
        title: content.title,
        description: content.description,
        layout: "grid",
        services: content.services.slice(0, 6).map((s: any) => ({
          title: s.title,
          description: s.description,
          icon: { type: "emoji", src: s.emoji, alt: `${s.title} icon` },
        })),
      };
    case "GALLERY":
      return {
        title: content.title,
        description: content.description,
        layout: "grid",
        columns: 3,
        images: await Promise.all(
          content.images.slice(0, 6).map((img: any) => resolveImage(img.query, img.alt, 600, 400))
        ),
      };
    case "TESTIMONIALS_WITH_PHOTOS":
      return {
        title: content.title,
        layout: "grid",
        testimonials: await Promise.all(
          content.testimonials.slice(0, 4).map(async (t: any) => ({
            quote: t.quote,
            author: t.author,
            role: t.role,
            rating: Math.min(5, Math.max(1, Math.round(t.rating ?? 5))),
            image: await resolveImage(t.portrait.query, t.portrait.alt, 400, 400, "portrait"),
          }))
        ),
      };
    case "TEAM":
      return {
        title: content.title,
        description: content.description,
        layout: "grid",
        members: await Promise.all(
          content.members.slice(0, 4).map(async (m: any) => ({
            name: m.name,
            role: m.role,
            bio: m.bio,
            image: await resolveImage(m.portrait.query, m.portrait.alt, 400, 400, "portrait"),
          }))
        ),
      };
    case "CONTACT":
      return {
        title: content.title,
        description: content.description,
        emailTo: "hello@example.com",
      };
  }
}

const SECTION_LABELS: Record<PlannedSection["blockType"], string> = {
  HERO_WITH_IMAGE: "Hero",
  SERVICES_WITH_ICONS: "Services",
  GALLERY: "Gallery",
  TESTIMONIALS_WITH_PHOTOS: "Testimonials",
  TEAM: "Team",
  CONTACT: "Contact",
};

export async function generateWebsite(
  brief: string,
  onProgress?: (message: string) => void
): Promise<{ project: Project; summary: string }> {
  onProgress?.("Reading your description and planning the site…");
  const plan = await generatePlan(brief);
  console.log(`🧠 [engine] Plan: "${plan.title}" (${plan.industry}), theme ${plan.theme}, ${plan.pages.length} page(s)`);
  const totalSections = plan.pages.reduce((n, p) => n + p.sections.length, 0);
  onProgress?.(`Planned "${plan.title}" — ${totalSections} sections, ${plan.theme} look. Writing the content…`);

  const pages: PageMeta[] = await Promise.all(
    plan.pages.map(async (page, pageIndex): Promise<PageMeta> => {
      const sections: SectionMeta[] = await Promise.all(
        page.sections.map(async (section, sectionIndex): Promise<SectionMeta> => {
          const content = await generateSectionContent(brief, plan, section);
          const data = await toSectionData(section.blockType, content);
          onProgress?.(`✓ ${SECTION_LABELS[section.blockType]} section written`);
          return {
            id: uid(),
            blockType: section.blockType,
            variant: "light",
            data,
            order: sectionIndex,
          };
        })
      );

      return {
        id: uid(),
        slug: page.slug,
        title: page.title,
        sections,
        meta: {
          title: `${page.title} - ${plan.title}`,
          description: plan.brandVoice,
          keywords: [plan.industry],
        },
        settings: { isPublished: true, isProtected: false },
        isHomePage: pageIndex === 0,
        order: pageIndex,
      };
    })
  );

  const project: Project = {
    id: uid(),
    title: plan.title,
    brandVoice: plan.brandVoice,
    theme: colorSchemas[plan.theme] ?? colorSchemas.professional,
    sitemap: pages,
    navigation: {
      type: "header",
      style: "professional",
      position: "top",
      items: pages.map((page, index) => ({
        id: `nav-${page.id}`,
        label: page.title,
        href: index === 0 ? "/" : `/${page.slug}`,
        type: "internal",
        pageId: page.id,
        order: index,
        isVisible: true,
      })),
    },
    siteSettings: {
      seo: {
        defaultTitle: plan.title,
        defaultDescription: plan.brandVoice,
        defaultKeywords: [plan.industry],
      },
      performance: { imageOptimization: true, lazyLoading: true, minification: true },
      features: { darkMode: false, multiLanguage: false, search: false, comments: false },
    },
    templateSource: "ai-generated",
  };

  const sectionCount = pages.reduce((n, p) => n + p.sections.length, 0);
  const summary = `I built "${plan.title}" — ${sectionCount} sections with a ${plan.theme} look. Every image is real and every button leads somewhere. Tell me what to change, or click any section to edit it.`;

  return { project, summary };
}
