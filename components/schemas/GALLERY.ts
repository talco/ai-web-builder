import { z } from "zod";
import { ImageAssetSchema } from "./HERO_WITH_IMAGE";

export const GallerySchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  images: z.array(ImageAssetSchema).min(1, "At least one image is required"),
  layout: z.enum(['grid', 'masonry', 'carousel', 'slider', 'lightbox']),
  columns: z.number().min(1).max(6).default(3),
  showCaptions: z.boolean().default(false),
  showNavigation: z.boolean().default(true),
  autoplay: z.boolean().default(false),
  spacing: z.enum(['tight', 'normal', 'loose']).default('normal')
});

export type GalleryData = z.infer<typeof GallerySchema>; 