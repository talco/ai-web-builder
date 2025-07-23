import { z } from "zod";

// Image asset schema
export const ImageAssetSchema = z.object({
  type: z.enum(['stock', 'placeholder', 'user_uploaded', 'ai_generated']),
  url: z.string().url(),
  alt: z.string(),
  aspectRatio: z.enum(['16:9', '4:3', '1:1', '3:2', 'auto']).optional(),
  position: z.enum(['center', 'top', 'bottom', 'left', 'right']).optional(),
  overlay: z.object({
    type: z.enum(['gradient', 'solid', 'pattern']),
    opacity: z.number().min(0).max(1),
    color: z.string().optional()
  }).optional(),
  effects: z.object({
    blur: z.number().min(0).max(10).optional(),
    brightness: z.number().min(0).max(2).optional(),
    contrast: z.number().min(0).max(2).optional(),
    grayscale: z.boolean().optional()
  }).optional()
});

export const HeroWithImageSchema = z.object({
  headline: z.string().min(1, "Headline is required"),
  subheadline: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  secondaryCtaLabel: z.string().optional(),
  secondaryCtaHref: z.string().optional(),
  image: ImageAssetSchema,
  layout: z.enum(['image-left', 'image-right', 'image-background', 'split-screen']),
  textOverlay: z.boolean().default(false),
  parallax: z.boolean().default(false)
});

export type HeroWithImageData = z.infer<typeof HeroWithImageSchema>; 