import { z } from "zod";
import { ImageAssetSchema } from "./HERO_WITH_IMAGE";

export const TestimonialsWithPhotosSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  layout: z.enum(['grid', 'carousel', 'single']),
  testimonials: z.array(z.object({
    quote: z.string().min(1, "Quote is required"),
    author: z.string().min(1, "Author name is required"),
    role: z.string().min(1, "Role is required"),
    company: z.string().optional(),
    image: ImageAssetSchema.optional(),
    rating: z.number().min(1).max(5).optional()
  })).min(1, "At least one testimonial is required")
});

export type TestimonialsWithPhotosData = z.infer<typeof TestimonialsWithPhotosSchema>; 