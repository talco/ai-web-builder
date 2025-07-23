import { z } from "zod";

export const ServicesWithIconsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  layout: z.enum(['grid', 'list', 'carousel']).default('grid'),
  services: z.array(z.object({
    title: z.string().min(1, "Service title is required"),
    description: z.string().min(1, "Service description is required"),
    icon: z.object({
      type: z.enum(['image', 'svg', 'emoji', 'icon-font']),
      src: z.string().min(1, "Icon source is required"),
      alt: z.string().min(1, "Icon alt text is required")
    }),
    link: z.string().url().optional(),
    features: z.array(z.string()).optional()
  })).min(1, "At least one service is required")
});

export type ServicesWithIconsData = z.infer<typeof ServicesWithIconsSchema>; 