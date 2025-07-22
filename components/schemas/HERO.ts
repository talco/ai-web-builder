import { z } from "zod";

export const HeroSchema = z.object({
  headline: z.string(),
  subheadline: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  imageUrl: z.string().url().optional()
});
export type HeroData = z.infer<typeof HeroSchema>;
