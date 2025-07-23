import { z } from "zod";
import { ImageAssetSchema } from "./HERO_WITH_IMAGE";

export const TeamSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  layout: z.enum(['grid', 'carousel', 'list']).default('grid'),
  members: z.array(z.object({
    name: z.string().min(1, "Name is required"),
    role: z.string().min(1, "Role is required"),
    bio: z.string().optional(),
    image: ImageAssetSchema.optional(),
    skills: z.array(z.string()).optional(),
    social: z.object({
      linkedin: z.string().url().optional(),
      twitter: z.string().url().optional(),
      email: z.string().email().optional(),
      website: z.string().url().optional()
    }).optional()
  })).min(1, "At least one team member is required")
});

export type TeamData = z.infer<typeof TeamSchema>; 